const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repositoryRoot = path.resolve(__dirname, '../..');
const indexPath = path.join(repositoryRoot, 'index.html');
const extractorPath = path.join(repositoryRoot, 'scripts/extract-inline-script.mjs');

test('inline extraction preserves the script and declares all external consumers', () => {
  const html = fs.readFileSync(indexPath, 'utf8');
  const inlineScripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)]
    .filter(([, attributes, body]) => !/\\bsrc\\s*=/.test(attributes) && body.trim());
  assert.equal(inlineScripts.length, 1, 'index.html must contain exactly one non-empty inline script');

  const [, , inlineBody] = inlineScripts[0];
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'nexfit-inline-contract-'));

  try {
    fs.copyFileSync(indexPath, path.join(temporaryDirectory, 'index.html'));
    const result = spawnSync(process.execPath, [extractorPath], {
      cwd: temporaryDirectory,
      encoding: 'utf8'
    });
    assert.equal(result.status, 0, result.stderr || 'inline script extraction must succeed');

    const generated = fs.readFileSync(path.join(temporaryDirectory, '.inline-script.generated.js'), 'utf8');
    assert.ok(generated.startsWith(inlineBody), 'generated file must preserve the original inline script unchanged');

    const referenceBlock = generated.match(/\\nvoid \\[([^\\]]+)\\];\\n$/);
    assert.ok(referenceBlock, 'generated file must append an explicit external-consumer reference block');
    const consumers = new Set(referenceBlock[1].split(',').map(value => value.trim()));

    const inlineFunctions = new Set(
      [...inlineBody.matchAll(/\\bfunction\\s+([A-Za-z_$][\\w$]*)\\s*\\(/g)].map(match => match[1])
    );
    const handlerExpressions = [...html.matchAll(/\\bon[a-z]+\\s*=\\s*["']([^"']+)["']/gi)]
      .map(match => match[1]);
    const htmlHandlerConsumers = new Set();
    for (const expression of handlerExpressions) {
      for (const identifier of expression.match(/[A-Za-z_$][\\w$]*/g) || []) {
        if (inlineFunctions.has(identifier)) htmlHandlerConsumers.add(identifier);
      }
    }

    for (const name of htmlHandlerConsumers) {
      assert.ok(consumers.has(name), 'HTML handler consumer must be declared: ' + name);
    }

    for (const name of [
      '$', 'db', 'currentUser', 'activities', 'durationSeconds',
      'formatDuration', 'normalizeHumanText', 'esc', 'init', 'render'
    ]) {
      assert.ok(consumers.has(name), 'classic module consumer must be declared: ' + name);
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
