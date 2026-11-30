import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const inlineScripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)]
  .filter(([, attributes, body]) => !/\\bsrc\\s*=/.test(attributes) && body.trim());

if (inlineScripts.length !== 1) {
  throw new Error(`Expected exactly one non-empty inline script; found ${inlineScripts.length}.`);
}

fs.writeFileSync('.inline-script.generated.js', inlineScripts[0][2], 'utf8');
