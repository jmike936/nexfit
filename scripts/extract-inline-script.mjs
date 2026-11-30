import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  .filter(([, attributes, body]) => !/\bsrc\s*=/.test(attributes) && body.trim());

if (inlineScripts.length !== 1) {
  throw new Error(`Expected exactly one non-empty inline script; found ${inlineScripts.length}.`);
}

// These names are consumed outside this script: HTML event-handler attributes and
// classic scripts loaded as separate files share the page's global lexical environment.
const externalConsumers = [
  // Referenced by inline HTML event-handler attributes.
  'closeFeedback', 'closeInstallHelp', 'setAuthMode', 'signOut',
  'openProfileSection', 'go', 'openModal', 'closeModal',
  // Referenced by classic browser modules loaded by index.html.
  '$', 'db', 'currentUser', 'activities', 'durationSeconds',
  'formatDuration', 'normalizeHumanText', 'esc', 'init', 'render'
];
const consumerReferences = '\nvoid [' + externalConsumers.join(', ') + '];\n';
fs.writeFileSync('.inline-script.generated.js', inlineScripts[0][2] + consumerReferences, 'utf8');
