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

const ASSETS_DIR = path.join(ROOT_DIR, 'src/assets');
const MANIFEST_DIR = path.join(ROOT_DIR, 'src/omada/assets');

function parseArgs(argv) {
  let omadaRoot = DEFAULT_OMADA_ROOT;
  let applyAssets = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--omada-root' && argv[i + 1]) {
      omadaRoot = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--apply-assets') {
      applyAssets = true;
    }
  }
  return { omadaRoot, applyAssets };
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

function parseCssVars(cssText) {
  const map = {};
  for (const m of cssText.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;}]+)/g)) {
    map[m[1]] = m[2].trim();
  }
  return map;
}

function parseBlockCssVars(cssText, blockPattern) {
  const match = cssText.match(blockPattern);
  return match ? parseCssVars(match[1]) : {};
}

function resolveCssVar(val, map, depth = 0) {
  if (!val || depth > 8) return val ?? '';
  return val.replace(/var\((--[a-zA-Z0-9_-]+)(?:,\s*([^)]+))?\)/g, (_, name, fb) => {
    const target = map[name] ?? fb;
    return target ? resolveCssVar(target, map, depth + 1) : `var(${name})`;
  });
}

function normalizeColorValue(val) {
  if (!val) return '';
  let s = val.trim().toLowerCase().replace(/\s+/g, ' ');
  s = s.replace(/0px/g, '0');
  // Expand 3-digit hex #rgb -> #rrggbb
  s = s.replace(/#([0-9a-f])([0-9a-f])([0-9a-f])\b/g, (_, r, g, b) => `#${r}${r}${g}${g}${b}${b}`);
  // Expand 4-digit hex #rgba -> rgba(r, g, b, a)
  s = s.replace(/#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])\b/g, (_, r, g, b, a) => {
    const rr = parseInt(r + r, 16);
    const gg = parseInt(g + g, 16);
    const bb = parseInt(b + b, 16);
    const aa = (parseInt(a + a, 16) / 255).toFixed(2);
    return `rgba(${rr}, ${gg}, ${bb}, ${aa})`;
  });
  // Expand 8-digit hex #rrggbbaa -> rgba(r, g, b, a)
  s = s.replace(/#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})\b/g, (_, r, g, b, a) => {
    const rr = parseInt(r, 16);
    const gg = parseInt(g, 16);
    const bb = parseInt(b, 16);
    const aa = (parseInt(a, 16) / 255).toFixed(2);
    return `rgba(${rr}, ${gg}, ${bb}, ${aa})`;
  });
  // Normalize rgba decimals
  s = s.replace(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/g, (_, r, g, b, a) => {
    return `rgba(${r}, ${g}, ${b}, ${Number(a).toFixed(2)})`;
  });
  // Normalize shadow shorthand (drop optional 4th 0 spread before color)
  s = s.replace(/(-?\d+(?:px)?)\s+(-?\d+(?:px)?)\s+(-?\d+(?:px)?)\s+0(?=\s+(?:rgba?|#))/g, '$1 $2 $3');
  // Normalize gradient stops like "linear-gradient(27deg, #00a870, #05c178)" vs "0%, ... 100%"
  s = s.replace(/\s+0%(?=,)/g, '').replace(/\s+100%(?=\))/g, '');
  return s;
}

function findHashedFile(dir, prefix, ext) {
  if (!fs.existsSync(dir)) return null;
  const hit = fs.readdirSync(dir).find((f) => f.startsWith(prefix) && f.endsWith(ext));
  return hit ? path.join(dir, hit) : null;
}

function readPngDimensions(buf) {
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  return { width: 120, height: 120 };
}

function readSvgDimensions(svgText, fallbackW = 20, fallbackH = 20) {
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

function parseColorRgb(colorStr) {
  if (!colorStr) return null;
  const s = colorStr.trim().toLowerCase();
  if (
    s === 'none' ||
    s === 'transparent' ||
    s === 'currentcolor' ||
    s === 'inherit' ||
    s.startsWith('url(')
  ) {
    return { skip: true };
  }
  if (s === 'black') return { r: 0, g: 0, b: 0 };
  if (s === 'white') return { r: 255, g: 255, b: 255 };
  if (/^#[0-9a-f]{3}$/.test(s)) {
    return {
      r: parseInt(s[1] + s[1], 16),
      g: parseInt(s[2] + s[2], 16),
      b: parseInt(s[3] + s[3], 16),
    };
  }
  if (/^#[0-9a-f]{6}$/.test(s) || /^#[0-9a-f]{8}$/.test(s)) {
    return {
      r: parseInt(s.slice(1, 3), 16),
      g: parseInt(s.slice(3, 5), 16),
      b: parseInt(s.slice(5, 7), 16),
    };
  }
  const rgbMatch = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
    };
  }
  return null;
}

function normalizeIconSvg(svgRaw, width, height) {
  let svg = svgRaw.trim();
  const openTagMatch = svg.match(/<svg\b([^>]*)>/i);
  if (openTagMatch) {
    let attrs = openTagMatch[1];
    const hasViewBox = /\bviewBox\s*=/i.test(attrs);
    const hasXmlns = /\bxmlns\s*=/i.test(attrs);
    const wMatch = attrs.match(/\bwidth\s*=\s*["']([^"']+)["']/i);
    const hMatch = attrs.match(/\bheight\s*=\s*["']([^"']+)["']/i);
    const vbW = Math.round(Number(wMatch?.[1]) || width || 20);
    const vbH = Math.round(Number(hMatch?.[1]) || height || 20);
    attrs = attrs
      .replace(/\s*\bwidth\s*=\s*["'][^"']*["']/gi, '')
      .replace(/\s*\bheight\s*=\s*["'][^"']*["']/gi, '');
    if (!hasXmlns) {
      attrs = ` xmlns="http://www.w3.org/2000/svg"${attrs}`;
    }
    if (!hasViewBox) {
      attrs += ` viewBox="0 0 ${vbW} ${vbH}"`;
    }
    svg = svg.replace(/<svg\b[^>]*>/i, `<svg${attrs}>`);
  }

  const colorMatches = [];
  for (const m of svg.matchAll(/\b(fill|stroke)\s*=\s*["']([^"']+)["']/gi)) {
    colorMatches.push(m[2]);
  }
  for (const m of svg.matchAll(/\b(fill|stroke)\s*:\s*([^;"']+)/gi)) {
    colorMatches.push(m[2]);
  }

  let hasChromatic = false;
  let hasNeutralDark = false;
  for (const rawColor of colorMatches) {
    const rgb = parseColorRgb(rawColor);
    if (!rgb || rgb.skip) continue;
    if (rgb.r >= 245 && rgb.g >= 245 && rgb.b >= 245) continue;
    const chroma = Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b);
    if (chroma > 18) {
      hasChromatic = true;
      break;
    }
    hasNeutralDark = true;
  }

  const monochrome = !hasChromatic && (hasNeutralDark || colorMatches.length === 0);
  if (monochrome) {
    svg = svg.replace(/\b(fill|stroke)\s*=\s*["']([^"']+)["']/gi, (full, prop, val) => {
      const rgb = parseColorRgb(val);
      if (!rgb || rgb.skip) return full;
      if (rgb.r >= 245 && rgb.g >= 245 && rgb.b >= 245) return full;
      return `${prop}="currentColor"`;
    });
    svg = svg.replace(/\b(fill|stroke)\s*:\s*([^;"']+)/gi, (full, prop, val) => {
      const rgb = parseColorRgb(val);
      if (!rgb || rgb.skip) return full;
      if (rgb.r >= 245 && rgb.g >= 245 && rgb.b >= 245) return full;
      return `${prop}:currentColor`;
    });
  }

  return { svg, monochrome };
}

function extractSymbolSvg(jsText, symbolId) {
  const escapedId = symbolId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<symbol([^>]*\\bid="${escapedId}"[^>]*)>([\\s\\S]*?)<\\/symbol>`, 'i');
  const match = jsText.match(re);
  if (!match) return null;
  const attrs = match[1];
  const inner = match[2];
  const vbMatch = attrs.match(/\bviewBox="([^"]+)"/i);
  const fillMatch = attrs.match(/\bfill="([^"]+)"/i);
  const viewBox = vbMatch ? vbMatch[1] : '0 0 20 20';
  const fillAttr = fillMatch ? ` fill="${fillMatch[1]}"` : ' fill="none"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${fillAttr}>${inner}</svg>`;
}

const CURATED_ICONS = [
  { name: 'olt', category: 'dashboard', source: 'oltJs', symbolId: 'olt', label: 'OLT Rack Unit' },
  { name: 'port-pon', category: 'topo', source: 'devIconsJs', symbolId: 'port-icon-pon', label: 'PON Optical Port' },
  { name: 'port-sfp', category: 'topo', source: 'devIconsJs', symbolId: 'port-icon-sfp', label: 'SFP Fiber Port' },
  { name: 'port-poe-active', category: 'topo', source: 'devIconsJs', symbolId: 'port-icon-poe-active', label: 'Active PoE Port' },
  { name: 'port-uplink', category: 'topo', source: 'devIconsJs', symbolId: 'port-icon-uplink', label: 'Uplink Port' },
  { name: 'port-lag', category: 'topo', source: 'devIconsJs', symbolId: 'port-icon-lag', label: 'LAG Port' },
  { name: 'port-stack-abnormal', category: 'status', source: 'devIconsJs', symbolId: 'port-icon-stack-abnormal', label: 'Stack Port Abnormal' },
  { name: 'speeds-up', category: 'status', source: 'devIconsJs', symbolId: 'speeds-icon-up', label: 'Upload Throughput' },
  { name: 'speeds-down', category: 'status', source: 'devIconsJs', symbolId: 'speeds-icon-down', label: 'Download Throughput' },
  { name: 'speeds-latency', category: 'status', source: 'devIconsJs', symbolId: 'speeds-icon-latency', label: 'Latency Indicator' },
  { name: 'menu-abnormal', category: 'sidebar', source: 'iconsJs', symbolId: 'menu-abnormal', label: 'Incidents & Abnormal' },
  { name: 'menu-intelli-recover', category: 'sidebar', source: 'iconsJs', symbolId: 'menu-intelliRecover', label: 'IntelliRecover' },
  { name: 'menu-ai-monitor', category: 'sidebar', source: 'iconsJs', symbolId: 'menu-aiMonitor', label: 'AI Monitor' },
  { name: 'menu-sd-wan', category: 'sidebar', source: 'iconsJs', symbolId: 'menu-sdWan', label: 'SD-WAN' },
  { name: 'menu-hotspot', category: 'sidebar', source: 'iconsJs', symbolId: 'menu-hotspot', label: 'Hotspot Manager' },
  { name: 'vms-fill', category: 'system', source: 'iconsJs', symbolId: 'vms-fill', label: 'Omada Guard VMS' },
  { name: 'network-fill', category: 'system', source: 'iconsJs', symbolId: 'network-fill', label: 'Omada Network' },
  { name: 'ai-rf-channel-planning', category: 'custom', source: 'file', rel: 'theme/img/svg/aiRf/channel_Plannning.svg', label: 'AI RF Channel Planning' },
  { name: 'ai-rf-power-adjustment', category: 'custom', source: 'file', rel: 'theme/img/svg/aiRf/power_Adjustment.svg', label: 'AI RF Power Adjustment' },
  { name: 'ai-rf-optimize-config', category: 'custom', source: 'file', rel: 'theme/img/svg/aiRf/optimize_config.svg', label: 'AI RF Optimize Config' },
  { name: 'ai-rf-schedule-config', category: 'custom', source: 'file', rel: 'theme/img/svg/aiRf/schedule-config.svg', label: 'AI RF Schedule Config' },
];

const CURATED_PRODUCTS = [
  // Wi-Fi 7 Flagship EAPs
  { name: 'eap783', category: 'wifi7-ap', label: 'EAP783 (Wi-Fi 7 BE22000)', rel: 'theme/img/topology/deviceicon/EAP787-V2.png' },
  { name: 'eap787', category: 'wifi7-ap', label: 'EAP787 (Wi-Fi 7 Tri-Band)', rel: 'theme/img/topology/deviceicon/EAP787-V1.png' },
  { name: 'eap773', category: 'wifi7-ap', label: 'EAP773 (Wi-Fi 7 BE11000)', rel: 'theme/img/topology/deviceicon/EAP773-V2.png' },
  { name: 'eap772', category: 'wifi7-ap', label: 'EAP772 (Wi-Fi 7 BE9300)', rel: 'theme/img/topology/deviceicon/EAP772-V3.png' },
  { name: 'eap772-outdoor', category: 'wifi7-ap', label: 'EAP772-Outdoor (Wi-Fi 7)', rel: 'theme/img/topology/deviceicon/EAP772-Outdoor.png' },
  { name: 'eap723', category: 'wifi7-ap', label: 'EAP723 (Wi-Fi 7 BE3600)', rel: 'theme/img/topology/deviceicon/EAP723-V2-2.png' },
  { name: 'eap725-wall', category: 'wifi7-ap', label: 'EAP725-Wall (Wi-Fi 7)', rel: 'theme/img/topology/deviceicon/EAP725-Wall.png' },
  // 10G/25G Core Switches & Gateways
  { name: 'sg6654xhp', category: 'switch-10g', label: 'SG6654XHP (L3 10G PoE++)', rel: 'theme/img/topology/deviceicon/SG6654XHP.png' },
  { name: 'sg6654x', category: 'switch-10g', label: 'SG6654X (L3 10G Stackable)', rel: 'theme/img/topology/deviceicon/SG6654X.png' },
  { name: 'sx6632yf', category: 'switch-25g', label: 'SX6632YF (25G/100G Core)', rel: 'theme/img/topology/deviceicon/SX6632YF.png' },
  { name: 'sx3016f', category: 'switch-10g', label: 'SX3016F (16-Port 10G SFP+)', rel: 'theme/img/topology/deviceicon/SX3016F.png' },
  { name: 'sg3428xmp', category: 'switch-10g', label: 'SG3428XMP (24-Port PoE+ 10G)', rel: 'theme/img/topology/deviceicon/SG3428XMP.png' },
  { name: 'er8411c-m2', category: 'gateway', label: 'ER8411C-M2 (10G VPN Gateway)', rel: 'theme/img/topology/deviceicon/ER8411C-M2.png' },
  { name: 'er7412-m2', category: 'gateway', label: 'ER7412-M2 (2.5G Multi-WAN)', rel: 'theme/img/topology/deviceicon/ER7412-M2.png' },
  { name: 'er707-m2', category: 'gateway', label: 'ER707-M2 (2.5G VPN Router)', rel: 'theme/img/topology/deviceicon/ER707-M2.png' },
  { name: 'g36', category: 'gateway', label: 'G36 (Omada Pro Gateway)', rel: 'theme/img/topology/deviceicon/G36.png' },
  { name: 'g611', category: 'gateway', label: 'G611 (Omada Pro 10G Gateway)', rel: 'theme/img/topology/deviceicon/G611.png' },
  // GPON & XGS-PON OLTs & ONU
  { name: 'ds-p7001-08', category: 'olt', label: 'DS-P7001-08 (8-Port GPON OLT)', rel: 'theme/img/topology/deviceicon/DS-P7001-08.png' },
  { name: 'ds-p7001-04', category: 'olt', label: 'DS-P7001-04 (4-Port GPON OLT)', rel: 'theme/img/topology/deviceicon/DS-P7001-04.png' },
  { name: 'ds-p7001-16', category: 'olt', label: 'DS-P7001-16 (16-Port GPON OLT)', rel: 'theme/img/topology/deviceicon/DS-P7001-16.png' },
  { name: 'ds-p7500-16', category: 'olt', label: 'DS-P7500-16 (16-Port GPON OLT)', rel: 'theme/img/topology/deviceicon/DS-P7500-16-V1.png' },
  { name: 'ds-p8000-x2', category: 'olt', label: 'DS-P8000-X2 (XGS-PON Chassis OLT)', rel: 'theme/img/topology/deviceicon/DS-P8000-X2.png' },
  { name: 'chassis-olt', category: 'olt', label: 'Chassis OLT (GPON/XGS-PON)', rel: 'theme/img/topology/Chassis_OLT.svg' },
  { name: 'onu-xn020-g3v', category: 'onu', label: 'XN020-G3v (GPON ONU)', rel: 'modules/dpms/static/XN020_G3v@1x-B1T7pFx7.svg' },
  // VIGI Surveillance IPCs & NVRs
  { name: 'vigi-ipc-c540', category: 'vigi-ipc', label: 'VIGI C540 (Pan/Tilt IPC)', rel: 'theme/img/topology/vms/ipc540@3x.png' },
  { name: 'vigi-ipc-c385', category: 'vigi-ipc', label: 'VIGI C385 (4K Full-Color IPC)', rel: 'theme/img/topology/vms/ipc385@3x.png' },
  { name: 'vigi-ipc-ptz5425', category: 'vigi-ipc', label: 'VIGI PTZ5425 (Optical Zoom IPC)', rel: 'theme/img/topology/vms/ipcPTZ5425@3x.png' },
  { name: 'vigi-nvr2016h', category: 'vigi-nvr', label: 'VIGI NVR2016H-16MP', rel: 'theme/img/topology/vms/nvr2016H16MP@3x.png' },
  { name: 'vigi-nvr4064h', category: 'vigi-nvr', label: 'VIGI NVR4064H (64-Ch NVR)', rel: 'theme/img/topology/vms/nvr4064H@3x.png' },
  { name: 'vigi-solar', category: 'vigi-solar', label: 'VIGI Solar Power System', rel: 'theme/img/topology/vms/SOLAR@3x.png' },
];

const CURATED_ILLUSTRATIONS = [
  {
    name: 'intellirecover-64',
    category: 'omada-6.4',
    label: 'IntelliRecover v6.4',
    lightRel: 'theme/img/scenario_img/IntelliRecover-light.svg',
    darkRel: 'theme/img/scenario_img/IntelliRecover-dark.svg',
  },
  {
    name: 'dashboard-olt',
    category: 'omada-6.4',
    label: 'Dashboard OLT',
    lightRel: 'theme/img/dashboardSite/olt-light.svg',
    darkRel: 'theme/img/dashboardSite/olt-dark.svg',
  },
  {
    name: 'dashboard-ipc',
    category: 'omada-6.4',
    label: 'Dashboard IPC',
    lightRel: 'theme/img/dashboardSite/ipc-light.svg',
    darkRel: 'theme/img/dashboardSite/ipc-dark.svg',
  },
  {
    name: 'dashboard-nvr',
    category: 'omada-6.4',
    label: 'Dashboard NVR',
    lightRel: 'theme/img/dashboardSite/nvr-light.svg',
    darkRel: 'theme/img/dashboardSite/nvr-dark.svg',
  },
  {
    name: 'dashboard-vigi',
    category: 'omada-6.4',
    label: 'Dashboard Omada Guard',
    lightRel: 'theme/img/dashboardSite/vigi-light.svg',
    darkRel: 'theme/img/dashboardSite/vigi-dark.svg',
  },
  {
    name: 'electricity-lack',
    category: 'omada-6.4',
    label: 'Insufficient PoE Budget',
    lightRel: 'theme/img/scenario_img/electricity-lack-light.svg',
    darkRel: 'theme/img/scenario_img/electricity-lack-dark.svg',
  },
  {
    name: 'config-security',
    category: 'omada-6.4',
    label: 'Security Policy Guard',
    lightRel: 'theme/img/scenario_img/config-security-light.svg',
    darkRel: 'theme/img/scenario_img/config-security-dark.svg',
  },
  {
    name: 'dns-service',
    category: 'omada-6.4',
    label: 'DNS Service',
    lightRel: 'theme/img/scenario_img/dns-service-light.svg',
    darkRel: 'theme/img/scenario_img/dns-service-dark.svg',
  },
  {
    name: 'mesh-success',
    category: 'omada-6.4',
    label: 'Mesh Adoption Success',
    lightRel: 'theme/img/scenario_img/mesh-success-light.svg',
    darkRel: 'theme/img/scenario_img/mesh-success-dark.svg',
  },
  {
    name: 'no-ips-ids',
    category: 'omada-6.4',
    label: 'IPS/IDS Disabled',
    lightRel: 'theme/img/scenario_img/no-ips-ids-light.svg',
    darkRel: 'theme/img/scenario_img/no-ips-ids-dark.svg',
  },
  {
    name: 'cloud-upload-failed',
    category: 'omada-6.4',
    label: 'Cloud Upload Failed',
    lightRel: 'theme/img/scenario_img/cloud-upload-failed-light.svg',
    darkRel: 'theme/img/scenario_img/cloud-upload-failed-dark.svg',
  },
  {
    name: 'cloud-download-failed',
    category: 'omada-6.4',
    label: 'Cloud Download Failed',
    lightRel: 'theme/img/scenario_img/cloud-download-failed-light.svg',
    darkRel: 'theme/img/scenario_img/cloud-download-failed-dark.svg',
  },
];

function auditTokens(omadaRoot) {
  const assetsDir = path.join(omadaRoot, 'assets');
  const lightCssPath = findHashedFile(assetsDir, '_light-theme-', '.css');
  const darkCssPath = findHashedFile(assetsDir, '_dark-theme-', '.css');
  const feCssPath = findHashedFile(assetsDir, 'fe-', '.css');

  if (!lightCssPath || !darkCssPath || !feCssPath) {
    console.warn('WARN: Missing 6.4 theme CSS files under', assetsDir);
    return { driftCount: 0, checked: 0 };
  }

  const feVars = parseCssVars(fs.readFileSync(feCssPath, 'utf8'));
  const lightOfficial = { ...feVars, ...parseCssVars(fs.readFileSync(lightCssPath, 'utf8')) };
  const darkOfficial = { ...feVars, ...parseCssVars(fs.readFileSync(darkCssPath, 'utf8')) };

  const localTokensCss = fs.readFileSync(path.join(ROOT_DIR, 'src/styles/tokens.css'), 'utf8');
  const localLight = parseBlockCssVars(localTokensCss, /:root\s*\{([\s\S]*?)\n\}/);
  const localDark = parseBlockCssVars(localTokensCss, /\[data-theme="dark"\],\s*\.dark\s*\{([\s\S]*?)\n\}/);

  const pairs = [
    ['--omada-brand', '--s-color-theme-main-deep'],
    ['--omada-brand-hover', '--s-color-theme-main-deep-hover'],
    ['--omada-brand-gradient', '--s-color-theme-main-linear-gradient'],
    ['--omada-topbar-bg', '--s-color-top-bar-background'],
    ['--omada-link', '--s-color-text-link'],
    ['--omada-link-hover', '--s-color-text-link-hover'],
    ['--omada-color-error-hover', '--s-color-theme-status-error-hover'],
    ['--omada-color-warning', '--s-color-theme-status-warn'],
    ['--omada-color-warning-minor', '--s-color-theme-status-remind'],
    ['--omada-text-primary', '--s-color-text-primary'],
    ['--omada-bg-surface', '--s-color-background-main'],
    ['--omada-bg-field', '--s-color-input-background'],
    ['--omada-bg-switch-off', '--s-color-switch-background-normal'],
    ['--omada-bg-switch-off-hover', '--s-color-switch-background-hover'],
    ['--omada-shadow-dropdown', '--s-color-shadow-primary'],
    ['--omada-shadow-popover', '--s-color-shadow-tertiary'],
    ['--omada-shadow-drawer', '--s-color-shadow-secondary'],
    ['--omada-chart-tooltip-bg', '--s-color-tooltips-chart-background'],
    ['--omada-chart-tooltip-title', '--s-color-tooltips-chart-text-title'],
    ['--omada-chart-tooltip-value', '--s-color-tooltips-chart-text-value'],
    ['--omada-chart-axis-pointer', '--s-color-tooltips-chart-axis-pointer-line'],
    ['--omada-chart-splitline', '--s-color-chart-splitLine-color'],
  ];

  let driftCount = 0;
  console.log('\n=== Omada 6.4.0.41 Official Token Calibration Audit ===');
  for (const [omadaVar, officialVar] of pairs) {
    const offL = resolveCssVar(lightOfficial[officialVar], lightOfficial);
    const offD = resolveCssVar(darkOfficial[officialVar], darkOfficial);
    const locL = localLight[omadaVar] ?? '(missing)';
    const locD = localDark[omadaVar] ?? '(missing)';
    const matchL = normalizeColorValue(locL) === normalizeColorValue(offL);
    const matchD = normalizeColorValue(locD) === normalizeColorValue(offD);
    if (!matchL || !matchD) {
      driftCount += 1;
      console.log(`  [DRIFT] ${omadaVar} <-> ${officialVar}`);
      if (!matchL) console.log(`     Light: local=${locL} | official=${offL}`);
      if (!matchD) console.log(`     Dark : local=${locD} | official=${offD}`);
    } else {
      console.log(`  [OK]    ${omadaVar} (L=${locL} | D=${locD})`);
    }
  }
  console.log(`Token audit summary: ${pairs.length - driftCount}/${pairs.length} matched, ${driftCount} drift(s).`);
  return { driftCount, checked: pairs.length };
}

function auditAndSyncAssets(omadaRoot, applyAssets) {
  const iconsPath = path.join(MANIFEST_DIR, 'iconsManifest.ts');
  const assetsPath = path.join(MANIFEST_DIR, 'assetsManifest.ts');

  const icons = readTsArrayConstant(iconsPath, 'OMADA_ICONS');
  const illustrations = readTsArrayConstant(assetsPath, 'OMADA_ILLUSTRATIONS');
  const clients = readTsArrayConstant(assetsPath, 'OMADA_CLIENTS');
  const products = readTsArrayConstant(assetsPath, 'OMADA_PRODUCTS');
  const brand = readTsArrayConstant(assetsPath, 'OMADA_BRAND_ASSETS');

  const existingIcons = new Set(icons.map((x) => x.name));
  const existingProducts = new Set(products.map((x) => `${x.name}::${x.theme}`));
  const existingIllustrations = new Set(illustrations.map((x) => `${x.name}::${x.theme}`));

  const jsDir = path.join(omadaRoot, 'js');
  const iconsJsPath = findHashedFile(jsDir, 'icons-', '.js');
  const devIconsJsPath = findHashedFile(jsDir, 'device-icons-', '.js');
  const oltJsPath = findHashedFile(jsDir, 'olt-', '.js');

  const sources = {
    iconsJs: iconsJsPath ? fs.readFileSync(iconsJsPath, 'utf8') : '',
    devIconsJs: devIconsJsPath ? fs.readFileSync(devIconsJsPath, 'utf8') : '',
    oltJs: oltJsPath ? fs.readFileSync(oltJsPath, 'utf8') : '',
  };

  const missingIcons = CURATED_ICONS.filter((item) => !existingIcons.has(item.name));
  const missingProducts = CURATED_PRODUCTS.filter(
    (item) =>
      !existingProducts.has(`${item.name}::light`) || !existingProducts.has(`${item.name}::dark`),
  );
  const missingIllustrations = CURATED_ILLUSTRATIONS.filter(
    (item) =>
      !existingIllustrations.has(`${item.name}::light`) ||
      !existingIllustrations.has(`${item.name}::dark`),
  );

  console.log('\n=== Omada 6.4.0.41 Curated Asset Delta Audit ===');
  console.log(`  Icons        : ${existingIcons.size} bundled | ${missingIcons.length} curated 6.4 missing`);
  console.log(`  Products     : ${new Set(products.map((p) => p.name)).size} slugs bundled | ${missingProducts.length} curated 6.4 missing`);
  console.log(`  Illustrations: ${new Set(illustrations.map((i) => i.name)).size} slugs bundled | ${missingIllustrations.length} curated 6.4 missing`);

  if (!applyAssets) {
    if (missingIcons.length > 0) {
      console.log('  Missing 6.4 icons:', missingIcons.map((i) => i.name).join(', '));
    }
    if (missingProducts.length > 0) {
      console.log('  Missing 6.4 products:', missingProducts.map((p) => p.name).join(', '));
    }
    if (missingIllustrations.length > 0) {
      console.log('  Missing 6.4 illustrations:', missingIllustrations.map((i) => i.name).join(', '));
    }
    return;
  }

  let addedIcons = 0;
  let addedProducts = 0;
  let addedIllustrations = 0;

  // 1. Sync Icons
  for (const spec of CURATED_ICONS) {
    if (existingIcons.has(spec.name)) continue;
    let rawSvg = null;
    if (spec.source === 'file') {
      const srcPath = path.join(omadaRoot, spec.rel);
      if (fs.existsSync(srcPath)) {
        rawSvg = fs.readFileSync(srcPath, 'utf8');
      }
    } else {
      rawSvg = extractSymbolSvg(sources[spec.source], spec.symbolId);
    }
    if (!rawSvg) {
      console.warn(`  [SKIP] Could not extract icon "${spec.name}" from 6.4 source`);
      continue;
    }
    const dims = readSvgDimensions(rawSvg, 20, 20);
    const norm = normalizeIconSvg(rawSvg, dims.width, dims.height);
    const relPath = `${spec.category}/${spec.name}.svg`;
    const destPath = path.join(ASSETS_DIR, 'icons', relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, norm.svg, 'utf8');
    icons.push({
      name: spec.name,
      category: spec.category,
      figmaName: `omada-6.4/${spec.label}`,
      figmaCategory: spec.category,
      figmaId: `omada-6.4-icon:${spec.name}`,
      relPath,
      format: 'svg',
      width: dims.width,
      height: dims.height,
      monochrome: norm.monochrome,
    });
    existingIcons.add(spec.name);
    addedIcons += 1;
  }

  // 2. Sync Products (Light + Dark paired files, externalized in standalone build)
  for (const spec of CURATED_PRODUCTS) {
    const srcPath = path.join(omadaRoot, spec.rel);
    if (!fs.existsSync(srcPath)) {
      console.warn(`  [SKIP] Missing 6.4 product image: ${srcPath}`);
      continue;
    }
    const ext = path.extname(srcPath).toLowerCase() === '.svg' ? 'svg' : 'png';
    const rawBuf = fs.readFileSync(srcPath);
    const dims =
      ext === 'png'
        ? readPngDimensions(rawBuf)
        : readSvgDimensions(rawBuf.toString('utf8'), 120, 120);

    for (const theme of ['light', 'dark']) {
      const key = `${spec.name}::${theme}`;
      if (existingProducts.has(key)) continue;
      const relPath = `${theme}/${spec.name}.${ext}`;
      const destPath = path.join(ASSETS_DIR, 'products', relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, rawBuf);
      products.push({
        name: spec.name,
        category: spec.category,
        figmaName: spec.label,
        figmaId: `omada-6.4-product:${spec.name}:${theme}`,
        theme,
        format: ext,
        width: dims.width,
        height: dims.height,
        relPath,
      });
      existingProducts.add(key);
      addedProducts += 1;
    }
  }

  // 3. Sync Light/Dark Illustrations
  for (const spec of CURATED_ILLUSTRATIONS) {
    for (const [theme, relSrc] of [
      ['light', spec.lightRel],
      ['dark', spec.darkRel],
    ]) {
      const key = `${spec.name}::${theme}`;
      if (existingIllustrations.has(key)) continue;
      const srcPath = path.join(omadaRoot, relSrc);
      if (!fs.existsSync(srcPath)) {
        console.warn(`  [SKIP] Missing 6.4 illustration: ${srcPath}`);
        continue;
      }
      const rawSvg = fs.readFileSync(srcPath, 'utf8');
      const dims = readSvgDimensions(rawSvg, 300, 160);
      const relPath = `${theme}/${spec.name}.svg`;
      const destPath = path.join(ASSETS_DIR, 'illustrations', relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, rawSvg, 'utf8');
      illustrations.push({
        name: spec.name,
        category: spec.category,
        figmaName: spec.label,
        figmaId: `omada-6.4-illustration:${spec.name}:${theme}`,
        theme,
        format: 'svg',
        width: dims.width,
        height: dims.height,
        relPath,
      });
      existingIllustrations.add(key);
      addedIllustrations += 1;
    }
  }

  icons.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  const iconCategories = Array.from(new Set(icons.map((i) => i.category))).sort();

  const iconsManifestSrc = `/* Auto-generated by scripts/unpack-figma-assets.mjs & scripts/audit-omada-64.mjs — do not edit manually */

export interface OmadaIconMeta {
  name: string;
  category: string;
  figmaName: string;
  figmaCategory: string;
  figmaId: string;
  relPath: string;
  format: 'svg' | 'png';
  width: number;
  height: number;
  monochrome: boolean;
}

export const OMADA_ICON_CATEGORIES = ${JSON.stringify(iconCategories, null, 2)} as const;

export const OMADA_ICONS: readonly OmadaIconMeta[] = ${JSON.stringify(icons, null, 2)};

export type OmadaIconName = (typeof OMADA_ICONS)[number]['name'];
`;

  const assetsManifestSrc = `/* Auto-generated by scripts/unpack-figma-assets.mjs & scripts/audit-omada-64.mjs — do not edit manually */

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

  fs.writeFileSync(iconsPath, iconsManifestSrc, 'utf8');
  fs.writeFileSync(assetsPath, assetsManifestSrc, 'utf8');

  console.log('\n=== Omada 6.4.0.41 Asset Sync Applied ===');
  console.log(
    `  Added: ${addedIcons} icons, ${addedProducts} product files (${addedProducts / 2} slugs), ${addedIllustrations} illustration files (${addedIllustrations / 2} slugs).`,
  );
  console.log(
    `  Totals: ${icons.length} icons, ${new Set(products.map((p) => p.name)).size} product slugs (${products.length} files), ${new Set(illustrations.map((i) => i.name)).size} illustration slugs (${illustrations.length} files).`,
  );
}

function main() {
  const { omadaRoot, applyAssets } = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(omadaRoot)) {
    console.log(
      `[audit-omada-64] External Omada 6.4.0.41 unpacked root not found at "${omadaRoot}"; skipping local audit.`,
    );
    return;
  }
  auditTokens(omadaRoot);
  auditAndSyncAssets(omadaRoot, applyAssets);
}

main();
