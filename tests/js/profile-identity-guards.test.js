const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repositoryRoot = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(repositoryRoot, 'index.html'), 'utf8');

test('profile state helpers reject responses from a different active account', () => {
  const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter(([, attributes, body]) => !/\bsrc\s*=/.test(attributes) && body.trim());
  assert.equal(inlineScripts.length, 1, 'index.html must contain exactly one non-empty inline script');

  const inlineBody = inlineScripts[0][2];
  const helpers = inlineBody.split(/\r?\n/).filter(line =>
    /^\s*function applyProfileUser(?:AndName)?IfCurrent\b/.test(line)
  );
  assert.equal(helpers.length, 2, 'both identity-guarded profile helpers must remain available');

  const activeUser = { id: 'user-a', user_metadata: { full_name: 'Before' } };
  const updatedUser = { id: 'user-a', user_metadata: { full_name: 'After' } };
  const context = { currentUser: activeUser, userName: 'Before' };
  vm.runInNewContext(helpers.join('\n'), context);

  assert.equal(context.applyProfileUserIfCurrent('user-a', updatedUser), true);
  assert.strictEqual(context.currentUser, updatedUser);

  context.currentUser = { id: 'user-b' };
  context.userName = 'Conta B';
  const staleResponse = { id: 'user-a', user_metadata: { full_name: 'Conta A' } };
  assert.equal(context.applyProfileUserAndNameIfCurrent('user-a', staleResponse, 'Conta A'), false);
  assert.equal(context.currentUser.id, 'user-b');
  assert.equal(context.userName, 'Conta B');

  const mismatchedResponse = { id: 'user-c', user_metadata: { full_name: 'Conta C' } };
  assert.equal(context.applyProfileUserAndNameIfCurrent('user-b', mismatchedResponse, 'Conta C'), false);
  assert.equal(context.currentUser.id, 'user-b');
  assert.equal(context.userName, 'Conta B');
});


test('profile confirms birth date once, keeps it immutable, and removes duplicate weight entry', () => {
  const details = html.slice(html.indexOf('id="profileDetails"'), html.indexOf('data-profile-action="professionalMeasurements"'));
  assert.ok(details.includes('id="profileBirthDate" type="date"'));
  assert.ok(details.includes('id="profileBirthDateHint"'));
  assert.ok(!details.includes('id="profileWeight"'));

  const inlineStart = html.lastIndexOf('<script>');
  const inlineEnd = html.indexOf('</script>', inlineStart);
  const inline = inlineStart >= 0 && inlineEnd > inlineStart ? html.slice(inlineStart + 8, inlineEnd) : '';
  assert.ok(inline.includes("$('profileBirthDate').disabled=Boolean(meta.birth_date)"));
  assert.ok(inline.includes("birth=meta.birth_date||$('profileBirthDate').value"));
  assert.ok(!inline.includes('weight_kg:weight'));
  assert.ok(html.includes('data-profile-action="settings"'));
  assert.ok(html.includes('M12 3.2 14 4.5'));
});
