#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_OMADA_ROOT =
  '/Users/chenyuanquan/Documents/Omada-Compare/artifacts/raw/omada/6.4.0.41/unpacked_web/static';
const DEFAULT_GENERIC_ROOT =
  '/Users/chenyuanquan/Documents/omada-design-system/core/assets/generic';

const ASSETS_DIR = path.join(ROOT_DIR, 'src/assets');
const MANIFEST_DIR = path.join(ROOT_DIR, 'src/omada/assets');

function parseArgs(argv) {
  let omadaRoot = DEFAULT_OMADA_ROOT;
  let genericRoot = DEFAULT_GENERIC_ROOT;
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--omada-root' && argv[i + 1]) {
      omadaRoot = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--generic-root' && argv[i + 1]) {
      genericRoot = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--dry-run') {
      dryRun = true;
    }
  }
  return { omadaRoot, genericRoot, dryRun };
}

function readTsArrayConstant(filePath, constName) {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.ES2022, true);
  let result = null;
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === constName &&
      node.initializer
    ) {
      const slice = sourceText.slice(node.initializer.getStart(sourceFile), node.initializer.getEnd());
      result = JSON.parse(slice);
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return result ?? [];
}

function readPngDimensions(buf) {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  return { width: 120, height: 120 };
}

function readSvgDimensions(svgText, fallbackW = 120, fallbackH = 120) {
  const vb = svgText.match(/\bviewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (vb) {
    return {
      width: Math.max(1, Math.round(Number(vb[1]) || fallbackW)),
      height: Math.max(1, Math.round(Number(vb[2]) || fallbackH)),
    };
  }
  const w = svgText.match(/\bwidth\s*=\s*["']([\d.]+)/i);
  const h = svgText.match(/\bheight\s*=\s*["']([\d.]+)/i);
  return {
    width: Math.max(1, Math.round(Number(w?.[1]) || fallbackW)),
    height: Math.max(1, Math.round(Number(h?.[1]) || fallbackH)),
  };
}

function readImageDimensions(filePath, buf, fallbackW = 120, fallbackH = 120) {
  const ext = path.extname(filePath).toLowerCase() === '.svg' ? 'svg' : 'png';
  const dims =
    ext === 'png'
      ? readPngDimensions(buf)
      : readSvgDimensions(buf.toString('utf8'), fallbackW, fallbackH);
  return { ext, ...dims };
}

function toKebabSlug(rawBase, { splitCamel = false } = {}) {
  let s = rawBase
    .replace(/@[0-9]+x$/i, '')
    .replace(/-(dark|light)$/i, '')
    .replace(/\+/g, '-plus');
  if (splitCamel) {
    s = s.replace(/([a-z0-9])([A-Z])/g, '$1-$2');
  }
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function inferProductCategory(slug, sourceKind) {
  if (sourceKind === 'vms') {
    if (slug.startsWith('vigi-nvr')) return 'vigi-nvr';
    if (slug.startsWith('vigi-solar')) return 'vigi-solar';
    return 'vigi-ipc';
  }
  if (sourceKind === 'topo' || sourceKind === 'noRealMachine') {
    return 'topo-icon';
  }
  if (/^eap7/i.test(slug)) return 'wifi7-ap';
  if (/^(eap|ap|beam-bridge|flex-bridge|sector-bridge|wave|hd620|outdoor|cloud-square|ac11|n11)/i.test(slug)) {
    return 'ap';
  }
  if (/^(er|dr|g36|g611|gateway|third-gateway|fusion)/i.test(slug)) return 'gateway';
  if (/^(ds-|chassis-olt)/i.test(slug)) return 'olt';
  if (/^(sx|sg6|s65|s75)/i.test(slug)) return 'switch-10g';
  if (/^(sg|sl|es|ies|s45|s55|tl-s)/i.test(slug)) return 'switch';
  if (/^(oc|c5300)/i.test(slug)) return 'controller';
  return 'omada-6.4';
}

function formatProductLabel(baseName, sourceKind) {
  const clean = baseName.replace(/@[0-9]+x$/i, '').replace(/-(dark|light)$/i, '');
  if (sourceKind === 'vms') {
    return clean.toUpperCase().startsWith('VIGI') ? clean : `VIGI ${clean}`;
  }
  return clean;
}

function choosePreferredFile(existingPath, candidatePath) {
  if (!existingPath) return candidatePath;
  const existBase = path.basename(existingPath);
  const candBase = path.basename(candidatePath);
  const exist3x = /@3x\./i.test(existBase);
  const cand3x = /@3x\./i.test(candBase);
  if (cand3x && !exist3x) return candidatePath;
  if (exist3x && !cand3x) return existingPath;
  const existSvg = existBase.toLowerCase().endsWith('.svg');
  const candSvg = candBase.toLowerCase().endsWith('.svg');
  if (candSvg && !existSvg) return candidatePath;
  if (existSvg && !candSvg) return existingPath;
  const existClean = !/[_\s]/.test(existBase);
  const candClean = !/[_\s]/.test(candBase);
  if (candClean && !existClean) return candidatePath;
  return fs.statSync(candidatePath).size > fs.statSync(existingPath).size
    ? candidatePath
    : existingPath;
}

function syncProducts(omadaRoot, products, dryRun) {
  const existingKeys = new Set(products.map((p) => `${p.name}::${p.theme}`));
  const existingSlugs = new Set(products.map((p) => p.name));

  const sources = [
    { dir: 'theme/img/topology/deviceicon', kind: 'deviceicon', splitCamel: false, exts: ['.png', '.svg'] },
    { dir: 'theme/img/topology/vms', kind: 'vms', splitCamel: false, exts: ['.png', '.svg'] },
    { dir: 'theme/img/topology/noRealMachineIcon', kind: 'noRealMachine', splitCamel: true, exts: ['.png', '.svg'] },
    { dir: 'theme/img/topology', kind: 'topo', splitCamel: true, exts: ['.svg'] },
  ];

  // Collect grouped light/dark candidates keyed by canonical slug
  const grouped = new Map();

  for (const src of sources) {
    const absDir = path.join(omadaRoot, src.dir);
    if (!fs.existsSync(absDir)) continue;
    const files = fs
      .readdirSync(absDir)
      .filter((f) => src.exts.includes(path.extname(f).toLowerCase()))
      .sort();

    for (const file of files) {
      const fullPath = path.join(absDir, file);
      if (!fs.statSync(fullPath).isFile() || fs.statSync(fullPath).size === 0) continue;

      const rawBase = file.slice(0, -path.extname(file).length);
      const isDark = /-dark$/i.test(rawBase);
      let slug = toKebabSlug(rawBase, { splitCamel: src.splitCamel });
      if (!slug) continue;

      if (src.kind === 'vms' && !slug.startsWith('vigi-')) {
        slug = `vigi-${slug}`;
      }

      if (!grouped.has(slug)) {
        grouped.set(slug, {
          slug,
          kind: src.kind,
          label: formatProductLabel(rawBase, src.kind),
          lightPath: null,
          darkPath: null,
        });
      }
      const rec = grouped.get(slug);
      if (isDark) {
        rec.darkPath = choosePreferredFile(rec.darkPath, fullPath);
      } else {
        rec.lightPath = choosePreferredFile(rec.lightPath, fullPath);
      }
    }
  }

  let addedEntries = 0;
  let addedSlugs = 0;

  for (const rec of grouped.values()) {
    const { slug } = rec;
    // Never disturb already-manifested slugs if both themes exist;
    // only add missing theme entries (or new slugs entirely).
    const lightSrc = rec.lightPath ?? rec.darkPath;
    const darkSrc = rec.darkPath ?? rec.lightPath;
    if (!lightSrc && !darkSrc) continue;

    // Skip single-theme existing Figma slugs unless a dedicated -dark file exists in 6.4
    const alreadyHadSlug = existingSlugs.has(slug);
    let slugAdded = false;

    for (const [theme, srcPath, hasExplicitVariant] of [
      ['light', lightSrc, Boolean(rec.lightPath)],
      ['dark', darkSrc, Boolean(rec.darkPath)],
    ]) {
      if (!srcPath) continue;
      const key = `${slug}::${theme}`;
      if (existingKeys.has(key)) continue;
      if (alreadyHadSlug && !hasExplicitVariant) continue;

      const buf = fs.readFileSync(srcPath);
      if (buf.length === 0) continue;
      const { ext, width, height } = readImageDimensions(srcPath, buf, 120, 120);
      const relPath = `${theme}/${slug}.${ext}`;
      const destPath = path.join(ASSETS_DIR, 'products', relPath);

      if (!dryRun) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, buf);
      }

      products.push({
        name: slug,
        category: inferProductCategory(slug, rec.kind),
        figmaName: rec.label,
        figmaId: `omada-6.4-product:${slug}:${theme}`,
        theme,
        format: ext,
        width,
        height,
        relPath,
      });
      existingKeys.add(key);
      addedEntries += 1;
      slugAdded = true;
    }

    if (slugAdded && !alreadyHadSlug) {
      addedSlugs += 1;
    }
  }

  return { addedEntries, addedSlugs };
}

function syncClients(omadaRoot, clients, dryRun) {
  const existingKeys = new Set(clients.map((c) => `${c.name}::${c.theme}`));
  const existingSlugs = new Set(clients.map((c) => c.name));

  const sources = [
    { dir: 'theme/img/clientIcon', kind: 'clientIcon', splitCamel: false },
    { dir: 'theme/img/topology/clients', kind: 'topoClients', splitCamel: true },
  ];

  const grouped = new Map();

  for (const src of sources) {
    const absDir = path.join(omadaRoot, src.dir);
    if (!fs.existsSync(absDir)) continue;
    const files = fs
      .readdirSync(absDir)
      .filter((f) => /\.(png|svg)$/i.test(f))
      .sort();

    for (const file of files) {
      const fullPath = path.join(absDir, file);
      if (!fs.statSync(fullPath).isFile() || fs.statSync(fullPath).size === 0) continue;
      const rawBase = file.slice(0, -path.extname(file).length);
      const isDark = /-dark$/i.test(rawBase);
      const slug = toKebabSlug(rawBase, { splitCamel: src.splitCamel });
      if (!slug) continue;

      if (!grouped.has(slug)) {
        grouped.set(slug, {
          slug,
          label: rawBase.replace(/-dark$/i, ''),
          lightPath: null,
          darkPath: null,
        });
      }
      const rec = grouped.get(slug);
      // Prefer clientIcon (first source) if already recorded for this theme
      if (isDark) {
        if (!rec.darkPath) rec.darkPath = fullPath;
      } else {
        if (!rec.lightPath) rec.lightPath = fullPath;
      }
    }
  }

  let addedEntries = 0;
  let addedSlugs = 0;

  for (const rec of grouped.values()) {
    const { slug } = rec;
    const alreadyHadSlug = existingSlugs.has(slug);
    let slugAdded = false;

    for (const [theme, srcPath] of [
      ['light', rec.lightPath],
      ['dark', rec.darkPath],
    ]) {
      if (!srcPath) continue;
      const key = `${slug}::${theme}`;
      if (existingKeys.has(key)) continue;

      const buf = fs.readFileSync(srcPath);
      if (buf.length === 0) continue;
      const { ext, width, height } = readImageDimensions(srcPath, buf, 40, 40);
      const relPath = `${theme}/${slug}.${ext}`;
      const destPath = path.join(ASSETS_DIR, 'clients', relPath);

      if (!dryRun) {
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, buf);
      }

      clients.push({
        name: slug,
        category: 'omada-6.4',
        figmaName: rec.label,
        figmaId: `omada-6.4-client:${slug}:${theme}`,
        theme,
        format: ext,
        width,
        height,
        relPath,
      });
      existingKeys.add(key);
      addedEntries += 1;
      slugAdded = true;
    }

    if (slugAdded && !alreadyHadSlug) {
      addedSlugs += 1;
    }
  }

  return { addedEntries, addedSlugs };
}

function syncIllustrations(omadaRoot, illustrations, dryRun) {
  const existingKeys = new Set(illustrations.map((i) => `${i.name}::${i.theme}`));
  const existingSlugs = new Set(illustrations.map((i) => i.name));

  const sources = [
    {
      dir: 'theme/img/scenario_img',
      mapSlug: (base) => {
        if (base.toLowerCase() === 'intellirecover') return 'intellirecover-64';
        return toKebabSlug(base, { splitCamel: false });
      },
      formatLabel: (base) => base,
    },
    {
      dir: 'theme/img/dashboardSite',
      mapSlug: (base) => `dashboard-${toKebabSlug(base, { splitCamel: false })}`,
      formatLabel: (base) => `Dashboard ${base.toUpperCase()}`,
    },
  ];

  let addedEntries = 0;
  let addedSlugs = 0;

  for (const src of sources) {
    const absDir = path.join(omadaRoot, src.dir);
    if (!fs.existsSync(absDir)) continue;
    const files = fs
      .readdirSync(absDir)
      .filter((f) => /-(light|dark)\.svg$/i.test(f))
      .sort();

    const grouped = new Map();
    for (const file of files) {
      const fullPath = path.join(absDir, file);
      if (!fs.statSync(fullPath).isFile() || fs.statSync(fullPath).size === 0) continue;
      const match = file.match(/^(.*)-(light|dark)\.svg$/i);
      if (!match) continue;
      const rawBase = match[1];
      const theme = match[2].toLowerCase();
      const slug = src.mapSlug(rawBase);
      if (!slug) continue;
      if (!grouped.has(slug)) {
        grouped.set(slug, { slug, label: src.formatLabel(rawBase), lightPath: null, darkPath: null });
      }
      const rec = grouped.get(slug);
      if (theme === 'light') rec.lightPath = fullPath;
      else rec.darkPath = fullPath;
    }

    for (const rec of grouped.values()) {
      const { slug } = rec;
      const alreadyHadSlug = existingSlugs.has(slug);
      let slugAdded = false;

      for (const [theme, srcPath] of [
        ['light', rec.lightPath],
        ['dark', rec.darkPath],
      ]) {
        if (!srcPath) continue;
        const key = `${slug}::${theme}`;
        if (existingKeys.has(key)) continue;

        const rawSvg = fs.readFileSync(srcPath, 'utf8');
        if (!rawSvg.trim()) continue;
        const dims = readSvgDimensions(rawSvg, 300, 160);
        const relPath = `${theme}/${slug}.svg`;
        const destPath = path.join(ASSETS_DIR, 'illustrations', relPath);

        if (!dryRun) {
          fs.mkdirSync(path.dirname(destPath), { recursive: true });
          fs.writeFileSync(destPath, rawSvg, 'utf8');
        }

        illustrations.push({
          name: slug,
          category: 'omada-6.4',
          figmaName: rec.label,
          figmaId: `omada-6.4-illustration:${slug}:${theme}`,
          theme,
          format: 'svg',
          width: dims.width,
          height: dims.height,
          relPath,
        });
        existingKeys.add(key);
        addedEntries += 1;
        slugAdded = true;
      }

      if (slugAdded && !alreadyHadSlug) {
        addedSlugs += 1;
      }
    }
  }

  return { addedEntries, addedSlugs };
}

function syncGenericTopologySvgs(genericRoot, dryRun) {
  if (!fs.existsSync(genericRoot)) {
    throw new Error(`Generic SVG source directory not found: ${genericRoot}`);
  }
  const destDir = path.join(ASSETS_DIR, 'generic');
  const files = fs
    .readdirSync(genericRoot)
    .filter((f) => f.toLowerCase().endsWith('.svg'))
    .sort();

  if (!dryRun) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  let copied = 0;
  for (const file of files) {
    const srcPath = path.join(genericRoot, file);
    const content = fs.readFileSync(srcPath, 'utf8');
    if (!content.trim()) {
      throw new Error(`Empty generic SVG source file: ${srcPath}`);
    }
    if (!dryRun) {
      fs.writeFileSync(path.join(destDir, file), content, 'utf8');
    }
    copied += 1;
  }
  return copied;
}

function validateManifestIntegrity({ illustrations, clients, products, brand }) {
  const groups = [
    { name: 'OMADA_ILLUSTRATIONS', dir: 'illustrations', entries: illustrations },
    { name: 'OMADA_CLIENTS', dir: 'clients', entries: clients },
    { name: 'OMADA_PRODUCTS', dir: 'products', entries: products },
    { name: 'OMADA_BRAND_ASSETS', dir: 'brand', entries: brand },
  ];

  for (const group of groups) {
    const seen = new Set();
    for (const entry of group.entries) {
      const key = `${entry.name}::${entry.theme}`;
      if (seen.has(key)) {
        throw new Error(`Duplicate ${group.name} key detected: ${key}`);
      }
      seen.add(key);

      const fullPath = path.join(ASSETS_DIR, group.dir, entry.relPath);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Missing asset file for ${group.name} (${key}): ${fullPath}`);
      }
      if (fs.statSync(fullPath).size === 0) {
        throw new Error(`Empty asset file for ${group.name} (${key}): ${fullPath}`);
      }
    }
  }
}

function main() {
  const { omadaRoot, genericRoot, dryRun } = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(omadaRoot)) {
    console.error(`[sync-omada-64-full] Omada 6.4 root not found: ${omadaRoot}`);
    process.exit(1);
  }

  const assetsPath = path.join(MANIFEST_DIR, 'assetsManifest.ts');
  const illustrations = readTsArrayConstant(assetsPath, 'OMADA_ILLUSTRATIONS');
  const clients = readTsArrayConstant(assetsPath, 'OMADA_CLIENTS');
  const products = readTsArrayConstant(assetsPath, 'OMADA_PRODUCTS');
  const brand = readTsArrayConstant(assetsPath, 'OMADA_BRAND_ASSETS');

  const prodResult = syncProducts(omadaRoot, products, dryRun);
  const clientResult = syncClients(omadaRoot, clients, dryRun);
  const illResult = syncIllustrations(omadaRoot, illustrations, dryRun);
  const genericCount = syncGenericTopologySvgs(genericRoot, dryRun);

  if (!dryRun) {
    validateManifestIntegrity({ illustrations, clients, products, brand });

    const assetsManifestSrc = `/* Auto-generated by scripts/unpack-figma-assets.mjs, scripts/audit-omada-64.mjs & scripts/sync-omada-64-full.mjs — do not edit manually */

export interface OmadaAssetMeta {
  name: string;
  category: string;
  figmaName: string;
  figmaId: string;
  theme: 'light' | 'dark';
  format: 'svg' | 'png';
  width: number;
  height: number;
  relPath: string;
}

export const OMADA_ILLUSTRATIONS: readonly OmadaAssetMeta[] = ${JSON.stringify(illustrations, null, 2)};

export const OMADA_CLIENTS: readonly OmadaAssetMeta[] = ${JSON.stringify(clients, null, 2)};

export const OMADA_PRODUCTS: readonly OmadaAssetMeta[] = ${JSON.stringify(products, null, 2)};

export const OMADA_BRAND_ASSETS: readonly OmadaAssetMeta[] = ${JSON.stringify(brand, null, 2)};

export type OmadaIllustrationName = (typeof OMADA_ILLUSTRATIONS)[number]['name'];
export type OmadaClientIconName = (typeof OMADA_CLIENTS)[number]['name'];
export type OmadaProductName = (typeof OMADA_PRODUCTS)[number]['name'];
export type OmadaBrandAssetName = (typeof OMADA_BRAND_ASSETS)[number]['name'];
`;

    fs.writeFileSync(assetsPath, assetsManifestSrc, 'utf8');
  }

  console.log('=== Omada 6.4.0.41 Full Asset Sync ===');
  console.log(
    `  Products     : +${prodResult.addedSlugs} slugs (+${prodResult.addedEntries} entries) -> total ${new Set(products.map((p) => p.name)).size} slugs (${products.length} entries)`,
  );
  console.log(
    `  Clients      : +${clientResult.addedSlugs} slugs (+${clientResult.addedEntries} entries) -> total ${new Set(clients.map((c) => c.name)).size} slugs (${clients.length} entries)`,
  );
  console.log(
    `  Illustrations: +${illResult.addedSlugs} slugs (+${illResult.addedEntries} entries) -> total ${new Set(illustrations.map((i) => i.name)).size} slugs (${illustrations.length} entries)`,
  );
  console.log(`  Generic SVGs : ${genericCount} files synced to src/assets/generic/`);
}

main();
