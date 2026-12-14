import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'src', 'data', 'animeData.json');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'localPosters.json');
const OUT_DIR = path.join(ROOT, 'public', 'posters');
const TMP_DIR = path.join(ROOT, '.tmp_posters');

const CONCURRENCY = 4;
const DELAY_MS = 60;
const MAX_WIDTH = 420;
const WEBP_QUALITY = 82;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function downloadWithCurl(url, tmpPath, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await execFileAsync(
        'curl.exe',
        [
          '-fsSL',
          '--max-time',
          '12',
          '-A',
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          '-o',
          tmpPath,
          url,
        ],
        { timeout: 15000 }
      );
      const stat = await fs.stat(tmpPath).catch(() => null);
      if (stat && stat.size > 500) return true;
      throw new Error(`File too small (${stat?.size || 0} bytes)`);
    } catch (err) {
      if (attempt === retries) throw err;
      await sleep(400 * attempt);
    }
  }
  return false;
}

async function convertToWebp(tmpInput, outWebp) {
  await execFileAsync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    tmpInput,
    '-vf',
    `scale='min(${MAX_WIDTH},iw)':-2`,
    '-c:v',
    'libwebp',
    '-quality',
    String(WEBP_QUALITY),
    outWebp,
  ]);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(TMP_DIR, { recursive: true });

  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const items = JSON.parse(raw);
  const manifest = {};

  let ok = 0;
  let skipped = 0;
  let failed = 0;

  const queue = items.filter((it) => it?.poster_url && it.poster_url.startsWith('http'));
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const idx = cursor++;
      const item = queue[idx];
      const key = `anime-${item.shiki_id || item.id}`;
      const filename = `${key}.webp`;
      const outPath = path.join(OUT_DIR, filename);

      try {
        const stat = await fs.stat(outPath).catch(() => null);
        if (stat && stat.size > 500) {
          manifest[String(item.id)] = filename;
          skipped++;
          continue;
        }

        const tmpPath = path.join(TMP_DIR, `${key}.img`);
        await downloadWithCurl(item.poster_url, tmpPath);
        await convertToWebp(tmpPath, outPath);
        await fs.unlink(tmpPath).catch(() => {});

        const outStat = await fs.stat(outPath);
        if (outStat.size > 200) {
          manifest[String(item.id)] = filename;
          ok++;
        } else {
          failed++;
        }
      } catch (err) {
        failed++;
        console.error(`[FAIL] ${item.id} (${item.title}): ${err.message}`);
      }

      if ((ok + skipped + failed) % 50 === 0) {
        console.log(`Progress: ${ok + skipped + failed}/${queue.length} (new=${ok}, cached=${skipped}, fail=${failed})`);
      }
      await sleep(DELAY_MS);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  await fs.rm(TMP_DIR, { recursive: true, force: true });

  const sortedManifest = Object.fromEntries(
    Object.entries(manifest).sort((a, b) => Number(a[0]) - Number(b[0]))
  );
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(sortedManifest, null, 2) + '\n', 'utf8');

  console.log(`Done! Total=${queue.length}, downloaded=${ok}, cached=${skipped}, failed=${failed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
