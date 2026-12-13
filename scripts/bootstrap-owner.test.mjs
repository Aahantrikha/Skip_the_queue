import test from 'node:test';
import assert from 'node:assert/strict';
import { bootstrapOwner } from './bootstrap-owner.mjs';

function fakeClient({ owners = [], matches = [{ id: 7, email: 'owner@example.com' }] } = {}) {
  const commands = [];
  return {
    commands,
    async query(sql, params) {
      commands.push({ sql, params });
      if (sql.startsWith('SELECT id FROM users')) return { rows: owners };
      if (sql.startsWith('SELECT id, email FROM users')) return { rows: matches };
      if (sql.startsWith('UPDATE users')) return { rows: [{ id: params[0], email: 'owner@example.com', role: 'owner' }] };
      return { rows: [] };
    },
  };
}

test('promotes one existing signup account in a fresh database', async () => {
  const client = fakeClient();
  const result = await bootstrapOwner(client, 'owner@example.com');
  assert.equal(result.role, 'owner');
  assert.equal(client.commands[0].sql, 'BEGIN ISOLATION LEVEL SERIALIZABLE');
  assert.deepEqual(client.commands[3].params, [7]);
  assert.equal(client.commands.at(-1).sql, 'COMMIT');
});

test('rolls back when an owner already exists', async () => {
  const client = fakeClient({ owners: [{ id: 1 }] });
  await assert.rejects(bootstrapOwner(client, 'owner@example.com'), /already exists/);
  assert.equal(client.commands.at(-1).sql, 'ROLLBACK');
  assert.equal(client.commands.some(command => command.sql.startsWith('UPDATE users')), false);
});

test('rolls back when the requested signup is missing', async () => {
  const client = fakeClient({ matches: [] });
  await assert.rejects(bootstrapOwner(client, 'missing@example.com'), /exactly one/);
  assert.equal(client.commands.at(-1).sql, 'ROLLBACK');
});
