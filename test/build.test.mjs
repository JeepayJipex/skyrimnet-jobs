import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const example = JSON.parse(readFileSync(new URL('../config.example.json', import.meta.url), 'utf8'));

function setUp(t) {
  const root = mkdtempSync(join(tmpdir(), 'skyrimnet jobs '));
  t.after(() => rmSync(root, { force: true, recursive: true }));

  for (const directory of ['scripts', 'Source/Scripts', 'Data', 'imports']) {
    mkdirSync(join(root, directory), { recursive: true });
  }
  copyFileSync(new URL('../scripts/build.ps1', import.meta.url), join(root, 'scripts', 'build.ps1'));
  const config = {
    ...example,
    compiler: join(root, 'compiler.ps1'),
    flags: join(root, 'flags.flg'),
    importDirectories: [join(root, 'imports')],
  };
  writeFileSync(config.flags, 'fixture flags');
  writeFileSync(config.compiler, [
    '$source = $args[0]',
    '$out = $args[3].Substring(3)',
    '$stem = [IO.Path]::GetFileNameWithoutExtension($source)',
    'Set-Content -LiteralPath (Join-Path $out "$stem.pex") -Value "fixture pex"',
  ].join('\n'));
  const configPath = join(root, 'config.local.json');
  writeFileSync(configPath, JSON.stringify(config));

  return {
    root,
    config,
    configPath,
    dist: join(root, 'dist'),
    build: () => spawnSync('pwsh', ['-NoProfile', '-File', join(root, 'scripts', 'build.ps1')], {
      encoding: 'utf8',
      timeout: 20_000,
    }),
    addPayload() {
      writeFileSync(join(root, 'Source', 'Scripts', 'SJ_Fixture.psc'), 'fixture source');
      writeFileSync(join(root, 'Data', 'SkyrimNetJobs.esp'), 'fixture plugin');
    },
  };
}

function expectFailure(result, diagnostic) {
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, diagnostic);
}

test('missing local configuration causes a failure with setup instructions', (t) => {
  const fixture = setUp(t);
  rmSync(fixture.configPath);
  expectFailure(fixture.build(), /Missing local build config/);
  assert.equal(existsSync(fixture.dist), false);
});

test('missing compiler causes a failure before staging', (t) => {
  const fixture = setUp(t);
  rmSync(fixture.config.compiler);
  expectFailure(fixture.build(), /invalid Papyrus compiler/);
  assert.equal(existsSync(fixture.dist), false);
});

test('a configured bootstrap with no Papyrus payload fails truthfully', (t) => {
  const fixture = setUp(t);
  expectFailure(fixture.build(), /No Papyrus sources to build/);
  assert.equal(existsSync(fixture.dist), false);
});

test('a compiler returning success without producing PEX fails', (t) => {
  const fixture = setUp(t);
  fixture.addPayload();
  writeFileSync(fixture.config.compiler, 'Write-Output "no output"');
  expectFailure(fixture.build(), /did not produce a nonempty/);
  assert.deepEqual(readdirSync(fixture.dist), []);
});

test('the archive has the expected MO2 layout and survives a failed rebuild', (t) => {
  const fixture = setUp(t);
  fixture.addPayload();
  const result = fixture.build();
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.deepEqual(readdirSync(fixture.dist), ['SkyrimNetJobs.zip']);

  const packagePath = join(fixture.dist, 'SkyrimNetJobs.zip');
  const before = readFileSync(packagePath);
  const expanded = join(fixture.root, 'expanded');
  const unzip = spawnSync('pwsh', [
    '-NoProfile', '-Command',
    'Expand-Archive -LiteralPath $env:JOBS_TEST_ZIP -DestinationPath $env:JOBS_TEST_EXTRACT',
  ], {
    env: { ...process.env, JOBS_TEST_ZIP: packagePath, JOBS_TEST_EXTRACT: expanded },
    encoding: 'utf8',
    timeout: 20_000,
  });
  assert.ifError(unzip.error);
  assert.equal(unzip.status, 0, unzip.stderr);
  assert.equal(readFileSync(join(expanded, 'SkyrimNetJobs.esp'), 'utf8'), 'fixture plugin');
  assert.match(readFileSync(join(expanded, 'Scripts', 'SJ_Fixture.pex'), 'utf8'), /^fixture pex/);
  assert.equal(readFileSync(join(expanded, 'Source', 'Scripts', 'SJ_Fixture.psc'), 'utf8'), 'fixture source');

  writeFileSync(fixture.config.compiler, 'exit 9');
  expectFailure(fixture.build(), /Papyrus compiler failed/);
  assert.deepEqual(readFileSync(packagePath), before);
  assert.deepEqual(readdirSync(fixture.dist), ['SkyrimNetJobs.zip']);
});
