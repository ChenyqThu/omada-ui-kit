/// <reference types="node" />
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const SKILL_DIR = path.join(ROOT_DIR, 'skills/omada-ui-kit');
const VERIFY_SCRIPT = path.join(SKILL_DIR, 'scripts/verify-demo.mjs');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')) as {
  version: string;
};

const tempDirs: string[] = [];

function createTempFile(fileName: string, content: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omada-verify-demo-'));
  tempDirs.push(dir);
  const fullPath = path.join(dir, fileName);
  fs.writeFileSync(fullPath, content, 'utf8');
  return fullPath;
}

function runVerifyDemo(filePath: string, extraArgs: string[] = []) {
  const res = spawnSync(process.execPath, [VERIFY_SCRIPT, ...extraArgs, filePath], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? '',
  };
}

describe('verify-demo.mjs Lexical Scanner Hardening & Theme Button Warnings', () => {
  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('catches JSX violations after .replace(/"/g, \'""\') inside <script type="text/babel"> in both lexical and ts-ast engines', () => {
    const htmlWithRegexQuotes = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${PKG.version}/dist/style.css" />
    <script src="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${PKG.version}/dist/standalone.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.28.4/babel.min.js"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="text/babel">
      const { OmadaProvider, SPageHeader, SButton } = window.OmadaUI;
      const escapeCsv = (val) => String(val).replace(/"/g, '""');

      function Demo() {
        const label = 'Export "CSV"';
        return (
          <OmadaProvider defaultThemeMode="light">
            <div>{label.replace(/"/g, '""')}</div>
            <SPageHeader title={escapeCsv('Report')} bogusProp="1" />
            <SButton type="primary">Export</SButton>
          </OmadaProvider>
        );
      }

      OmadaUI.render(<Demo />, '#root');
    </script>
  </body>
</html>
`;

    const filePath = createTempFile('regex-quote-demo.html', htmlWithRegexQuotes);

    for (const engineArgs of [['--engine=lexical'], ['--engine=ts-ast']]) {
      const res = runVerifyDemo(filePath, engineArgs);
      expect(res.status, `Expected non-zero exit under ${engineArgs[0]}`).not.toBe(0);
      expect(res.stderr).toContain('Unknown/ghost prop `bogusProp` on <SPageHeader>');
      expect(res.stderr).toContain('<SButton> does not accept `type=`');
      expect(res.stdout).not.toContain('verified 0 JSX element(s)');
    }
  });

  it('rejects <script type="text/babel"> blocks that yield 0 JSX elements instead of silently passing', () => {
    const htmlWithZeroJsx = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${PKG.version}/dist/style.css" />
    <script src="https://cdn.jsdelivr.net/npm/@chenyqthu/omada-ui-kit@${PKG.version}/dist/standalone.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.28.4/babel.min.js"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="text/babel">
      // <OmadaProvider comment-only placeholder
      const x = 1 + 2;
      console.log(x);
    </script>
  </body>
</html>
`;

    const filePath = createTempFile('zero-jsx-demo.html', htmlWithZeroJsx);

    for (const engineArgs of [['--engine=lexical'], ['--engine=ts-ast']]) {
      const res = runVerifyDemo(filePath, engineArgs);
      expect(res.status, `Expected error on 0 JSX elements under ${engineArgs[0]}`).not.toBe(0);
      expect(res.stderr).toContain('Extracted 0 JSX elements from <script type="text/babel">');
    }
  });

  it('warns when <SButton onClick> calls setThemeMode inside SEmulatorShell or SAppShell, without warning shell-less pages or dashboard templates', () => {
    const emulatorWithThemeBtn = `import React from 'react';
import { OmadaProvider, SEmulatorShell, SPageHeader, SButton, useOmadaTheme } from '@chenyqthu/omada-ui-kit';
export const Demo = () => {
  const { resolvedTheme, setThemeMode } = useOmadaTheme();
  return (
    <OmadaProvider>
      <SEmulatorShell activeKey="dashboard" onSelect={() => {}}>
        <div style={{ padding: '20px 44px 24px 24px' }}>
          <SPageHeader
            title="Dashboard"
            extra={
              <SButton variant="secondary" onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}>
                Toggle Theme
              </SButton>
            }
          />
        </div>
      </SEmulatorShell>
    </OmadaProvider>
  );
};
`;

    const appShellWithThemeBtn = `import React from 'react';
import { OmadaProvider, SAppShell, SButton, useOmadaTheme } from '@chenyqthu/omada-ui-kit';
export const Demo = () => {
  const { setThemeMode } = useOmadaTheme();
  return (
    <OmadaProvider>
      <SAppShell navGroups={[]} activeKey="home" onSelect={() => {}}>
        <SButton variant="secondary" onClick={() => setThemeMode('dark')}>Dark</SButton>
      </SAppShell>
    </OmadaProvider>
  );
};
`;

    const shellLessWithThemeBtn = `import React from 'react';
import { OmadaProvider, SButton, useOmadaTheme } from '@chenyqthu/omada-ui-kit';
export const Demo = () => {
  const { setThemeMode } = useOmadaTheme();
  return (
    <OmadaProvider>
      <SButton variant="secondary" onClick={() => setThemeMode('dark')}>Dark</SButton>
    </OmadaProvider>
  );
};
`;

    const emuPath = createTempFile('emu-theme-btn.tsx', emulatorWithThemeBtn);
    const appPath = createTempFile('app-theme-btn.tsx', appShellWithThemeBtn);
    const barePath = createTempFile('bare-theme-btn.tsx', shellLessWithThemeBtn);

    for (const engineArgs of [['--engine=lexical'], ['--engine=ts-ast']]) {
      const emuRes = runVerifyDemo(emuPath, engineArgs);
      expect(emuRes.status).toBe(0);
      expect(emuRes.stderr).toMatch(/WARN .*Top Bar 已内置主题切换器，请勿在页面内重复渲染主题按钮/);

      const appRes = runVerifyDemo(appPath, engineArgs);
      expect(appRes.status).toBe(0);
      expect(appRes.stderr).toMatch(/WARN .*Top Bar 已内置主题切换器，请勿在页面内重复渲染主题按钮/);

      const bareRes = runVerifyDemo(barePath, engineArgs);
      expect(bareRes.status).toBe(0);
      expect(bareRes.stderr).not.toContain('Top Bar 已内置主题切换器');

      for (const tpl of ['templates/dashboard.html', 'templates/dashboard.tsx']) {
        const tplRes = runVerifyDemo(path.join(SKILL_DIR, tpl), engineArgs);
        expect(tplRes.status).toBe(0);
        expect(tplRes.stderr).not.toContain('Top Bar 已内置主题切换器');
      }
    }
  });
});
