'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const baseUrl = process.env.POSTGREST_URL || 'http://localhost:3000';
const secret = process.env.PGRST_JWT_SECRET;
assert.ok(secret && secret.length >= 32, 'PGRST_JWT_SECRET must be configured');

const athleteId = '30000000-0000-4000-8000-000000000001';
const unrelatedId = '30000000-0000-4000-8000-000000000003';
const sourceProgramId = process.env.POSTGREST_SOURCE_PROGRAM_ID;
assert.ok(sourceProgramId, 'POSTGREST_SOURCE_PROGRAM_ID must be configured');

function token(subject) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    role: 'authenticated',
    sub: subject,
    aud: 'authenticated',
    exp: Math.floor(Date.now() / 1000) + 180
  })).toString('base64url');
  const input = header + '.' + payload;
  const signature = crypto.createHmac('sha256', secret).update(input).digest('base64url');
  return input + '.' + signature;
}

async function rpc(name, subject, body) {
  return fetch(baseUrl + '/rpc/' + name, {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + token(subject),
      'content-type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify(body)
  });
}

(async () => {
  const first = await rpc('nexfit_fork_assigned_program', athleteId, { p_program: sourceProgramId });
  assert.equal(first.status, 200, 'authorized athlete should be able to invoke the fork RPC');
  const firstId = await first.json();
  assert.match(firstId, /^[0-9a-f-]{36}$/i, 'RPC must return a program UUID');

  const retry = await rpc('nexfit_fork_assigned_program', athleteId, { p_program: sourceProgramId });
  assert.equal(retry.status, 200, 'retry should return the existing personal copy');
  assert.equal(await retry.json(), firstId, 'retry must be idempotent');

  const denied = await rpc('nexfit_fork_assigned_program', unrelatedId, { p_program: sourceProgramId });
  assert.ok(denied.status >= 400, 'an unrelated authenticated account must not fork this program');

  process.stdout.write('PostgREST RPC integration passed: authenticated call, idempotent retry, and ownership denial.\\n');
})().catch(error => {
  process.stderr.write(String(error && error.stack || error) + '\\n');
  process.exitCode = 1;
});
