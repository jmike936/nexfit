'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const shell = fs.readFileSync('musculacao.js', 'utf8');
const start = shell.indexOf('async function newVersion()');
const end = shell.indexOf('async function addSubworkout()', start);
assert.ok(start >= 0 && end > start, 'newVersion() source must be available');
const flow = shell.slice(start, end);

function createDatabase(failAt = null) {
  const failures = new Set(Array.isArray(failAt) ? failAt : failAt ? [failAt] : []);
  const state = {
    versions: [{ id: 'active-version', program_id: 'program-1', version_number: 1, status: 'active' }],
    subworkouts: [{ id: 'old-subworkout', version_id: 'active-version', identity_id: 'sub-identity', title: 'Treino A', position: 1 }],
    exercises: [{
      id: 'old-exercise',
      subworkout_id: 'old-subworkout',
      identity_id: 'exercise-identity',
      catalog_exercise_id: null,
      name: 'Agachamento',
      position: 1,
      sets: [{ reps: 10, load_kg: 40 }],
      rest_seconds: 60,
      notes: null,
      media_url: null,
      media_end_url: null,
      execution_instructions: null,
      primary_muscles: [],
      secondary_muscles: [],
    }],
    sessions: [{ id: 'historic-session', version_id: 'active-version', subworkout_id: 'old-subworkout' }],
    setLogs: [{ id: 'historic-set', session_id: 'historic-session', exercise_id: 'old-exercise', load_kg: 40 }],
    operations: [],
    pendingVersionId: 'pending-version',
    pendingSubworkoutId: 'pending-subworkout',
  };

  function result(data = null, error = null) {
    return { data, error };
  }

  function execute(query, single = false) {
    const { table, method, filters, payload } = query;
    const filter = key => filters.find(([name]) => name === key)?.[1];
    let operation = '';

    if (table === 'training_program_versions' && method === 'select') {
      operation = filter('status') === 'pending' ? 'read-pending-version' : 'read-version-number';
    } else if (table === 'training_program_versions' && method === 'insert') {
      operation = 'insert-version';
    } else if (table === 'training_program_versions' && method === 'update') {
      operation = 'archive-version';
    } else if (table === 'training_subworkouts' && method === 'select') {
      operation = filter('version_id') === state.pendingVersionId ? 'list-copied-subworkouts' : 'read-old-subworkouts';
    } else if (table === 'training_subworkouts' && method === 'insert') {
      operation = 'insert-subworkout';
    } else if (table === 'training_subworkouts' && method === 'delete') {
      operation = 'delete-copied-subworkouts';
    } else if (table === 'training_exercises' && method === 'select') {
      operation = 'read-old-exercises';
    } else if (table === 'training_exercises' && method === 'insert') {
      operation = 'insert-exercises';
    } else if (table === 'training_exercises' && method === 'delete') {
      operation = 'delete-copied-exercises';
    } else if (table === 'app_notifications' && method === 'insert') {
      operation = 'insert-notification';
    }

    state.operations.push(operation);
    if (failures.has(operation)) {
      return result(null, { message: `injected failure: ${operation}`, code: 'TEST_FAILURE' });
    }

    if (operation === 'read-pending-version') return result([]);
    if (operation === 'read-version-number') return result([{ version_number: 1 }]);
    if (operation === 'insert-version') {
      const row = { id: state.pendingVersionId, program_id: 'program-1', version_number: 2, status: 'pending', ...payload };
      state.versions.push(row);
      return result(row);
    }
    if (operation === 'read-old-subworkouts') {
      return result(state.subworkouts.filter(row => row.version_id === 'active-version').map(row => ({ ...row })));
    }
    if (operation === 'insert-subworkout') {
      const row = { id: state.pendingSubworkoutId, ...payload };
      state.subworkouts.push(row);
      return result(row);
    }
    if (operation === 'read-old-exercises') {
      return result(state.exercises.filter(row => row.subworkout_id === 'old-subworkout').map(row => ({ ...row })));
    }
    if (operation === 'insert-exercises') {
      const rows = Array.isArray(payload) ? payload : [payload];
      state.exercises.push(...rows.map((row, index) => ({ id: `pending-exercise-${index + 1}`, ...row })));
      return result(null);
    }
    if (operation === 'list-copied-subworkouts') {
      return result(state.subworkouts.filter(row => row.version_id === state.pendingVersionId).map(({ id }) => ({ id })));
    }
    if (operation === 'delete-copied-exercises') {
      const ids = query.inValues || [];
      state.exercises = state.exercises.filter(row => !ids.includes(row.subworkout_id));
      return result(null);
    }
    if (operation === 'delete-copied-subworkouts') {
      state.subworkouts = state.subworkouts.filter(row => row.version_id !== state.pendingVersionId);
      return result(null);
    }
    if (operation === 'archive-version') {
      const row = state.versions.find(item => item.id === state.pendingVersionId);
      if (row) row.status = payload.status;
      return result(null);
    }
    if (operation === 'insert-notification') return result(null);

    return result(single ? null : []);
  }

  class Query {
    constructor(table) {
      this.table = table;
      this.method = 'select';
      this.filters = [];
      this.payload = null;
      this.columns = null;
      this.inValues = [];
    }
    select(columns) { this.columns = columns; return this; }
    eq(key, value) { this.filters.push([key, value]); return this; }
    in(key, values) { this.filters.push([key, values]); this.inValues = values; return this; }
    order() { return this; }
    limit() { return this; }
    insert(payload) { this.method = 'insert'; this.payload = payload; return this; }
    update(payload) { this.method = 'update'; this.payload = payload; return this; }
    delete() { this.method = 'delete'; return this; }
    single() { return Promise.resolve(execute(this, true)); }
    then(resolve, reject) { return Promise.resolve(execute(this)).then(resolve, reject); }
  }

  return {
    state,
    from(table) { return new Query(table); },
  };
}

async function runVersionCopy(failAt = null) {
  const db = createDatabase(failAt);
  const warnings = [];
  const dialogs = [];
  const context = {
    dbRef: () => db,
    current: { id: 'program-1', athlete_id: 'athlete-1' },
    version: { id: 'active-version', status: 'active' },
    editorSubworkoutId: null,
    userRef: () => ({ id: 'athlete-1' }),
    canEditProgramLocally: () => true,
    withProgramActionLock: (_name, action) => action(),
    showWorkoutDialog: async options => {
      dialogs.push(options);
      return options.input ? 'Ajuste de teste' : null;
    },
    openProgram: async () => true,
    console: { warn: (...args) => warnings.push(args) },
  };
  vm.runInNewContext(`${flow}\nglobalThis.__runNewVersion = newVersion;`, context);
  const result = await context.__runNewVersion();
  return { result, state: db.state, warnings, dialogs };
}

for (const stage of [
  'read-old-subworkouts',
  'insert-subworkout',
  'read-old-exercises',
  'insert-exercises',
]) {
  test(`newVersion() cleans its partial copy after ${stage} fails`, async () => {
    const { result, state } = await runVersionCopy(stage);

    assert.equal(result, false);
    assert.equal(state.versions.find(row => row.id === 'active-version').status, 'active');
    assert.equal(state.versions.find(row => row.id === 'pending-version').status, 'archived');
    assert.deepEqual(state.subworkouts.map(row => row.id), ['old-subworkout']);
    assert.deepEqual(state.exercises.map(row => row.id), ['old-exercise']);
    assert.deepEqual(state.sessions, [{ id: 'historic-session', version_id: 'active-version', subworkout_id: 'old-subworkout' }]);
    assert.deepEqual(state.setLogs, [{ id: 'historic-set', session_id: 'historic-session', exercise_id: 'old-exercise', load_kg: 40 }]);
    assert.ok(state.operations.includes('archive-version'));
  });
}

test('newVersion() reports when cleanup itself fails and leaves the pending version for manual repair', async () => {
  const { result, state, dialogs } = await runVersionCopy(['insert-exercises', 'delete-copied-subworkouts']);

  assert.equal(result, false);
  assert.equal(state.versions.find(row => row.id === 'active-version').status, 'active');
  assert.equal(state.versions.find(row => row.id === 'pending-version').status, 'pending');
  assert.deepEqual(state.subworkouts.map(row => row.id), ['old-subworkout', 'pending-subworkout']);
  assert.equal(dialogs.some(options => options.message?.includes('Não foi possível arquivar a cópia incompleta')), true);
});

test('newVersion() completes a successful copy while preserving stable identities', async () => {
  const { result, state } = await runVersionCopy();

  assert.equal(result, true);
  assert.equal(state.versions.find(row => row.id === 'active-version').status, 'active');
  assert.equal(state.versions.find(row => row.id === 'pending-version').status, 'pending');
  const copiedSubworkout = state.subworkouts.find(row => row.id === 'pending-subworkout');
  const copiedExercise = state.exercises.find(row => row.id === 'pending-exercise-1');
  assert.equal(copiedSubworkout.identity_id, 'sub-identity');
  assert.equal(copiedExercise.identity_id, 'exercise-identity');
  assert.equal(state.sessions.length, 1);
  assert.equal(state.setLogs.length, 1);
});
