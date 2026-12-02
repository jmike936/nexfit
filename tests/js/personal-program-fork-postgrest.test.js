'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const baseUrl = process.env.POSTGREST_URL || 'http://localhost:3000';
const secret = process.env.PGRST_JWT_SECRET;
assert.ok(secret && secret.length >= 32, 'PGRST_JWT_SECRET must be configured');

const athleteId = '30000000-0000-4000-8000-000000000001';
const professionalId = '30000000-0000-4000-8000-000000000002';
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

async function request(path, subject, method = 'GET', body = null) {
  const headers = {
    authorization: 'Bearer ' + token(subject),
    accept: 'application/json'
  };
  const options = { method, headers };
  if (body !== null) {
    headers['content-type'] = 'application/json';
    headers.prefer = 'return=representation';
    options.body = JSON.stringify(body);
  }
  return fetch(baseUrl + '/' + path, options);
}

async function rpc(name, subject, body) {
  return request('rpc/' + name, subject, 'POST', body);
}

async function expectNoRows(response, label) {
  assert.equal(response.status, 200, label + ' should be filtered by RLS, not fail the request');
  assert.deepEqual(await response.json(), [], label + ' must not mutate an assigned source row');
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

  // The athlete may read and start from the assigned source, but direct table writes
  // must not bypass the read-only source boundary.
  const sourceResponse = await request('training_programs?id=eq.' + sourceProgramId + '&select=id,title,current_version_id', athleteId);
  assert.equal(sourceResponse.status, 200);
  const [source] = await sourceResponse.json();
  assert.ok(source && source.current_version_id, 'assigned source must remain readable');

  const workoutsResponse = await request('training_subworkouts?version_id=eq.' + source.current_version_id + '&select=id,title', athleteId);
  assert.equal(workoutsResponse.status, 200);
  const [workout] = await workoutsResponse.json();
  assert.ok(workout, 'assigned source workout must remain readable');

  const exercisesResponse = await request('training_exercises?subworkout_id=eq.' + workout.id + '&select=id,name', athleteId);
  assert.equal(exercisesResponse.status, 200);
  const [exercise] = await exercisesResponse.json();
  assert.ok(exercise, 'assigned source exercise must remain readable');

  const sourceManage = await rpc('nexfit_can_manage_program', athleteId, { p_program: sourceProgramId });
  assert.equal(sourceManage.status, 200);
  assert.equal(await sourceManage.json(), false, 'athlete must not manage the assigned source');
  const sourceUpdate = await request('training_programs?id=eq.' + sourceProgramId, athleteId, 'PATCH', { title: 'MUTATED BY ATHLETE' });
  await expectNoRows(sourceUpdate, 'assigned program update');

  const versionUpdate = await request('training_program_versions?id=eq.' + source.current_version_id, athleteId, 'PATCH', { change_note: 'MUTATED BY ATHLETE' });
  await expectNoRows(versionUpdate, 'assigned version update');

  const versionInsert = await request('training_program_versions', athleteId, 'POST', {
    program_id: sourceProgramId,
    version_number: 99,
    created_by: athleteId,
    change_note: 'Unauthorized version',
    status: 'pending'
  });
  assert.ok(versionInsert.status >= 400, 'athlete must not insert a version into the assigned source');


  const workoutUpdate = await request('training_subworkouts?id=eq.' + workout.id, athleteId, 'PATCH', { title: 'MUTATED BY ATHLETE' });
  await expectNoRows(workoutUpdate, 'assigned workout update');

  const exerciseUpdate = await request('training_exercises?id=eq.' + exercise.id, athleteId, 'PATCH', { name: 'MUTATED BY ATHLETE' });
  await expectNoRows(exerciseUpdate, 'assigned exercise update');

  const exerciseDelete = await request('training_exercises?id=eq.' + exercise.id, athleteId, 'DELETE');
  assert.ok([200, 204].includes(exerciseDelete.status), 'assigned exercise delete should be filtered by RLS');
  if (exerciseDelete.status === 200) assert.deepEqual(await exerciseDelete.json(), [], 'assigned exercise delete must affect no rows');

  const blockedWorkoutInsert = await request('training_subworkouts', athleteId, 'POST', {
    version_id: source.current_version_id,
    title: 'Unauthorized workout',
    position: 99
  });
  assert.ok(blockedWorkoutInsert.status >= 400, 'athlete must not insert a workout into the assigned source');

  const blockedExerciseInsert = await request('training_exercises', athleteId, 'POST', {
    subworkout_id: workout.id,
    name: 'Unauthorized exercise',
    position: 99
  });
  assert.ok(blockedExerciseInsert.status >= 400, 'athlete must not insert an exercise into the assigned source');

  // Confirming a professional's pending source version remains possible after the
  // athlete creates a personal fork; the fork must remain independent and active.
  const pendingResponse = await request('training_program_versions?program_id=eq.' + sourceProgramId + '&status=eq.pending&select=id', athleteId);
  assert.equal(pendingResponse.status, 200);
  const [pendingVersion] = await pendingResponse.json();
  assert.ok(pendingVersion, 'professional pending version should be visible to the athlete');
  const confirmSource = await rpc('nexfit_confirm_program_version', athleteId, { p_version: pendingVersion.id });
  assert.ok([200, 204].includes(confirmSource.status), 'athlete must be able to confirm the professional source version');
  const sourceAfterConfirmResponse = await request('training_programs?id=eq.' + sourceProgramId + '&select=current_version_id', athleteId);
  const [sourceAfterConfirm] = await sourceAfterConfirmResponse.json();
  assert.equal(sourceAfterConfirm.current_version_id, pendingVersion.id, 'assigned source should point to its confirmed version');
  const forkAfterConfirmResponse = await request('training_programs?id=eq.' + firstId + '&select=status', athleteId);
  const [forkAfterConfirm] = await forkAfterConfirmResponse.json();
  assert.equal(forkAfterConfirm.status, 'active', 'confirming source version must not alter the personal fork');

  // RLS must also prevent moving personally owned rows into the assigned source.
  const forkVersionResponse = await request('training_programs?id=eq.' + firstId + '&select=current_version_id', athleteId);
  const [forkProgram] = await forkVersionResponse.json();
  const forkWorkoutsResponse = await request('training_subworkouts?version_id=eq.' + forkProgram.current_version_id + '&select=id', athleteId);
  const [forkWorkout] = await forkWorkoutsResponse.json();
  const forkExercisesResponse = await request('training_exercises?subworkout_id=eq.' + forkWorkout.id + '&select=id', athleteId);
  const [forkExercise] = await forkExercisesResponse.json();
  assert.ok(forkWorkout && forkExercise, 'personal fork should contain editable workout and exercise rows');

  const moveWorkoutIntoSource = await request('training_subworkouts?id=eq.' + forkWorkout.id, athleteId, 'PATCH', {
    version_id: source.current_version_id
  });
  assert.ok(moveWorkoutIntoSource.status >= 400, 'RLS WITH CHECK must reject moving a personal workout into the assigned source');

  const moveExerciseIntoSource = await request('training_exercises?id=eq.' + forkExercise.id, athleteId, 'PATCH', {
    subworkout_id: workout.id
  });
  assert.ok(moveExerciseIntoSource.status >= 400, 'RLS WITH CHECK must reject moving a personal exercise into the assigned source');

  // A personal copy remains editable by its athlete.
  const personalManage = await rpc('nexfit_can_manage_program', athleteId, { p_program: firstId });
  assert.equal(personalManage.status, 200);
  assert.equal(await personalManage.json(), true, 'athlete must manage their personal fork');
  const personalUpdate = await request('training_programs?id=eq.' + firstId, athleteId, 'PATCH', { title: 'Minha cópia pessoal' });
  assert.equal(personalUpdate.status, 200);
  const personalRows = await personalUpdate.json();
  assert.equal(personalRows.length, 1, 'athlete must be able to edit their own personal fork');
  assert.equal(personalRows[0].title, 'Minha cópia pessoal');

  // The assigned professional retains the authorized management path.
  const professionalManage = await rpc('nexfit_can_manage_program', professionalId, { p_program: sourceProgramId });
  assert.equal(professionalManage.status, 200);
  assert.equal(await professionalManage.json(), true, 'authorized professional must manage the assigned source');
  const professionalUpdate = await request('training_programs?id=eq.' + sourceProgramId, professionalId, 'PATCH', { title: 'Programa atualizado pelo profissional' });
  assert.equal(professionalUpdate.status, 200);
  const professionalRows = await professionalUpdate.json();
  assert.equal(professionalRows.length, 1, 'authorized professional must retain source management access');

  process.stdout.write('PostgREST integration passed: idempotent fork, source read-only enforcement, personal-copy editing, professional access, and ownership denial.\n');
})().catch(error => {
  process.stderr.write(String(error && error.stack || error) + '\n');
  process.exitCode = 1;
});
