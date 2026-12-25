import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const WALL_DIR = path.join(ROOT, 'public', 'wallpaper');
const LOGO_DIR = path.join(ROOT, 'public', 'logos');
const META_PATH = path.join(ROOT, 'src', 'data', 'wallpaper.generated.json');
const UI_SVG_PATH = path.join(ROOT, 'src', 'data', 'ui-svg-icons.generated.json');
const TECH_SVG_PATH = path.join(ROOT, 'src', 'data', 'tech-svg-icons.generated.json');
const TECH_META_PATH = path.join(ROOT, 'src', 'data', 'tech-svg-viewboxes.generated.json');
const TECH_SPRITE_PATH = path.join(ROOT, 'public', 'icons', 'tech-sprite.svg');
const FORCE = process.argv.includes('--force');

const BING_ARCHIVE_URL =
  'https://www.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN';

function getTodayStamp() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10).replace(/-/g, '');
}

function readExistingMeta() {
  try {
    return JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
  } catch {
    return null;
  }
}

function wallpaperAssetsPresent() {
  return ['today-828.avif', 'today-1280.avif', 'today-1920.avif', 'today-828.webp', 'today-1280.webp', 'today-1920.webp'].every(
    (name) => fs.existsSync(path.join(WALL_DIR, name)),
  );
}

async function fetchBingSource() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const metaRes = await fetch(BING_ARCHIVE_URL, {
      signal: ctrl.signal,
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; AstroBuild/1.0)' },
    });
    if (!metaRes.ok) throw new Error(`Bing archive HTTP ${metaRes.status}`);
    const payload = await metaRes.json();
    const item = payload?.images?.[0];
    if (!item?.url) throw new Error('Bing archive missing images[0].url');
    const imgUrl = new URL(item.url, 'https://www.bing.com').href;
    const imgRes = await fetch(imgUrl, { signal: ctrl.signal });
    if (!imgRes.ok) throw new Error(`Bing image HTTP ${imgRes.status}`);
    const buf = Buffer.from(await imgRes.arrayBuffer());
    return {
      buffer: buf,
      date: item.startdate || getTodayStamp(),
      title: item.title || 'Bing Daily Wallpaper',
      copyright: item.copyright || '',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function createFallbackWallpaperBuffer() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <radialGradient id="g1" cx="20%" cy="22%" r="78%">
        <stop offset="0%" stop-color="#0ea5e9"/>
        <stop offset="48%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#020617"/>
      </radialGradient>
      <radialGradient id="g2" cx="82%" cy="18%" r="55%">
        <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#g1)"/>
    <rect width="1920" height="1080" fill="url(#g2)"/>
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 92 }).toBuffer();
}

async function buildWallpaperVariants(source) {
  fs.mkdirSync(WALL_DIR, { recursive: true });
  const base = sharp(source.buffer).rotate();

  const [avif828, avif1280, avif1920, webp828, webp1280, webp1920, lqipBuf, rawGrid] = await Promise.all([
    base
      .clone()
      .resize(828, 466, { fit: 'cover' })
      .avif({ quality: 58, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(1280, 720, { fit: 'cover' })
      .avif({ quality: 58, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(1920, 1080, { fit: 'cover' })
      .avif({ quality: 56, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(828, 466, { fit: 'cover' })
      .webp({ quality: 78, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(1280, 720, { fit: 'cover' })
      .webp({ quality: 78, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(1920, 1080, { fit: 'cover' })
      .webp({ quality: 76, effort: 5 })
      .toBuffer(),
    base
      .clone()
      .resize(24, 14, { fit: 'cover' })
      .webp({ quality: 45, effort: 6 })
      .toBuffer(),
    base
      .clone()
      .resize(32, 18, { fit: 'cover' })
      .removeAlpha()
      .raw()
      .toBuffer(),
  ]);

  fs.writeFileSync(path.join(WALL_DIR, 'today-828.avif'), avif828);
  fs.writeFileSync(path.join(WALL_DIR, 'today-1280.avif'), avif1280);
  fs.writeFileSync(path.join(WALL_DIR, 'today-1920.avif'), avif1920);
  fs.writeFileSync(path.join(WALL_DIR, 'today-828.webp'), webp828);
  fs.writeFileSync(path.join(WALL_DIR, 'today-1280.webp'), webp1280);
  fs.writeFileSync(path.join(WALL_DIR, 'today-1920.webp'), webp1920);

  // 计算与首屏暗色渐变叠加后的 32×18 局部亮度网格（0..100 整数），供前端 O(1) 查表实现零回读对比度自适应
  const lumaGrid = [];
  for (let y = 0; y < 18; y++) {
    const ny = y / 17;
    const scrimAlpha = ny < 0.5 ? 0.42 + (0.28 - 0.42) * (ny * 2) : 0.28 + (0.54 - 0.28) * ((ny - 0.5) * 2);
    const keep = 1 - scrimAlpha;
    for (let x = 0; x < 32; x++) {
      const idx = (y * 32 + x) * 3;
      const r = (rawGrid[idx] / 255) * keep;
      const g = (rawGrid[idx + 1] / 255) * keep;
      const b = (rawGrid[idx + 2] / 255) * keep;
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumaGrid.push(Math.round(luma * 100));
    }
  }

  const meta = {
    date: source.date,
    fetchedStamp: getTodayStamp(),
    title: source.title,
    copyright: source.copyright,
    lqip: `data:image/webp;base64,${lqipBuf.toString('base64')}`,
    lumaWidth: 32,
    lumaHeight: 18,
    lumaGrid,
  };
  fs.mkdirSync(path.dirname(META_PATH), { recursive: true });
  fs.writeFileSync(META_PATH, `${JSON.stringify(meta)}\n`);
  console.log(
    `[prepare-assets] wallpaper ${meta.date}: 828.avif=${(avif828.length / 1024).toFixed(1)}KB, 1280.avif=${(avif1280.length / 1024).toFixed(1)}KB, 1920.avif=${(avif1920.length / 1024).toFixed(1)}KB, 1280.webp=${(webp1280.length / 1024).toFixed(1)}KB, lqip=${lqipBuf.length}B`,
  );
}

async function optimizeLogos() {
  if (!fs.existsSync(LOGO_DIR)) return;
  const pngs = fs.readdirSync(LOGO_DIR).filter((f) => f.endsWith('.png'));
  let converted = 0;
  for (const file of pngs) {
    const src = path.join(LOGO_DIR, file);
    const dst = path.join(LOGO_DIR, file.replace(/\.png$/, '.webp'));
    if (!FORCE && fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) {
      continue;
    }
    const buf = await sharp(src)
      .resize(128, 128, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 96, effort: 5 })
      .toBuffer();
    fs.writeFileSync(dst, buf);
    converted++;
  }
  if (converted > 0) {
    console.log(`[prepare-assets] optimized ${converted} logo PNG -> WebP assets`);
  }
}

function buildSvgIconRegistry() {
  const lucide = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'node_modules', '@iconify-json', 'lucide', 'icons.json'), 'utf8'),
  );
  const simple = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, 'node_modules', '@iconify-json', 'simple-icons', 'icons.json'),
      'utf8',
    ),
  );
  const sets = { lucide, 'simple-icons': simple };

  const emit = (srcFile, outPath, label) => {
    const src = fs.readFileSync(srcFile, 'utf8');
    const specs = new Set([...src.matchAll(/icon-\[([a-z-]+)--([a-z0-9-]+)\]/g)].map((m) => m[0]));
    const out = {};
    for (const spec of [...specs].sort()) {
      const m = /^icon-\[([a-z-]+)--([a-z0-9-]+)\]$/.exec(spec);
      if (!m) continue;
      const set = sets[m[1]];
      if (!set) continue;
      const raw = m[2];
      const alias = set.aliases?.[raw]?.parent;
      const entry = set.icons[raw] ?? (alias ? set.icons[alias] : undefined);
      if (!entry) continue;
      const w = entry.width ?? set.width ?? 24;
      const h = entry.height ?? set.height ?? 24;
      out[spec] = { viewBox: `0 0 ${w} ${h}`, body: entry.body };
    }
    const json = `${JSON.stringify(out)}\n`;
    if (!fs.existsSync(outPath) || fs.readFileSync(outPath, 'utf8') !== json) {
      fs.writeFileSync(outPath, json);
      console.log(
        `[prepare-assets] built ${label} SVG registry (${Object.keys(out).length} icons, ${(json.length / 1024).toFixed(1)}KB)`,
      );
    }
  };

  emit(path.join(ROOT, 'src', 'data', 'icons.ts'), UI_SVG_PATH, 'UI');
  emit(path.join(ROOT, 'src', 'data', 'techIcons.ts'), TECH_SVG_PATH, 'Tech');

  // 生成同源外部技术图标 Sprite（供 <use href="/icons/tech-sprite.svg#..." /> 复用，避免在 29 份 HTML 与 JS 中重复内联 30+ KB 路径）
  const techReg = JSON.parse(fs.readFileSync(TECH_SVG_PATH, 'utf8'));
  const viewBoxes = {};
  const symbols = [];
  for (const [spec, entry] of Object.entries(techReg)) {
    const id = `tech-ic-${spec.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`;
    viewBoxes[spec] = entry.viewBox;
    symbols.push(`<symbol id="${id}" viewBox="${entry.viewBox}">${entry.body}</symbol>`);
  }
  const spriteSvg = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${symbols.join('')}</defs></svg>\n`;
  fs.mkdirSync(path.dirname(TECH_SPRITE_PATH), { recursive: true });
  if (!fs.existsSync(TECH_SPRITE_PATH) || fs.readFileSync(TECH_SPRITE_PATH, 'utf8') !== spriteSvg) {
    fs.writeFileSync(TECH_SPRITE_PATH, spriteSvg);
    console.log(
      `[prepare-assets] built Tech SVG sprite (${symbols.length} symbols, ${(spriteSvg.length / 1024).toFixed(1)}KB)`,
    );
  }
  const metaJson = `${JSON.stringify(viewBoxes)}\n`;
  if (!fs.existsSync(TECH_META_PATH) || fs.readFileSync(TECH_META_PATH, 'utf8') !== metaJson) {
    fs.writeFileSync(TECH_META_PATH, metaJson);
  }
}

async function main() {
  const today = getTodayStamp();
  const existing = readExistingMeta();
  const upToDate =
    !FORCE && existing?.fetchedStamp === today && wallpaperAssetsPresent();

  if (!upToDate) {
    try {
      const source = await fetchBingSource();
      await buildWallpaperVariants(source);
    } catch (err) {
      if (existing && wallpaperAssetsPresent()) {
        console.warn(`[prepare-assets] Bing fetch skipped (${err.message}), keeping existing wallpaper ${existing.date}`);
      } else {
        console.warn(`[prepare-assets] Bing fetch failed (${err.message}), generating local aurora fallback`);
        const fallbackBuf = await createFallbackWallpaperBuffer();
        await buildWallpaperVariants({
          buffer: fallbackBuf,
          date: today,
          title: 'Aurora Fallback',
          copyright: '',
        });
      }
    }
  }

  await optimizeLogos();
  buildSvgIconRegistry();
}

await main();
