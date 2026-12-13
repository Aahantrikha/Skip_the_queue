import pg from 'pg';
import { pathToFileURL } from 'node:url';

export async function bootstrapOwner(client, email) {
  if (typeof email !== 'string' || !email.trim()) throw new Error('Pass the email of an existing signup account');

  await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
  try {
    const owners = await client.query("SELECT id FROM users WHERE role IN ('owner', 'admin') LIMIT 1");
    if (owners.rows.length) throw new Error('An owner or admin already exists; no account was changed');

    const matches = await client.query('SELECT id, email FROM users WHERE lower(email) = lower($1) FOR UPDATE', [email.trim()]);
    if (matches.rows.length !== 1) throw new Error('Expected exactly one existing signup account; no account was changed');

    const result = await client.query("UPDATE users SET role = 'owner' WHERE id = $1 RETURNING id, email, role", [matches.rows[0].id]);
    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const email = process.argv[2];
  if (!process.env.DATABASE_URL || !email || process.argv.length !== 3) {
    console.error('Usage: DATABASE_URL=<new-demo-database-url> npm run db:bootstrap-owner -- <existing-account-email>');
    process.exit(1);
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const user = await bootstrapOwner(client, email);
    console.log(`Promoted ${user.email} to owner`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}
