#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function copyDirRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const canonicalSkillDir = path.join(ROOT_DIR, 'skills/omada-ui-kit');
const homeDir = os.homedir();
const alwaysTargets = [path.join(homeDir, '.gemini/config/skills/omada-ui-kit')];
const optionalParents = [
  path.join(homeDir, '.agents/skills'),
  path.join(homeDir, '.claude/skills'),
  path.join(homeDir, '.cursor/skills'),
  path.join(homeDir, '.codex/skills'),
];

if (!fs.existsSync(canonicalSkillDir)) {
  console.error(`Missing canonical skill directory: ${canonicalSkillDir}`);
  process.exit(1);
}

const targets = [
  ...alwaysTargets,
  ...optionalParents
    .filter((parent) => fs.existsSync(parent))
    .map((parent) => path.join(parent, 'omada-ui-kit')),
];

for (const targetDir of targets) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  copyDirRecursive(canonicalSkillDir, targetDir);
  console.log(`Synced canonical skill bundle to ${targetDir}`);
}
