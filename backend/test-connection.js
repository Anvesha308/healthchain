// test-connection.js
require('dotenv').config();
const { MongoClient } = require('mongodb');

async function main() {
  console.log('Attempting connection...');
  console.log('URI (password hidden):', process.env.MONGO_URI.replace(/:[^:@]+@/, ':****@'));

  const client = new MongoClient(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
  });

  try {
    await client.connect();
    console.log('SUCCESS: Connected to MongoDB');
    const admin = client.db().admin();
    await admin.serverStatus().catch(() => null);
    console.log('Server reachable, ping result ok');
  } catch (err) {
    console.error('RAW ERROR NAME:', err.name);
    console.error('RAW ERROR MESSAGE:', err.message);
    if (err.cause) {
      console.error('UNDERLYING CAUSE:', err.cause);
    }
    if (err.errors) {
      console.error('DETAILED ERRORS:', JSON.stringify(err.errors, null, 2));
    }
    if (err.reason) {
      console.error('--- PER-SERVER REASON ---');
      try {
        console.error(JSON.stringify(err.reason, (key, value) =>
          value instanceof Map ? Object.fromEntries(value) : value, 2));
      } catch (stringifyErr) {
        console.error('(could not stringify reason, printing raw object)');
        console.error(err.reason);
      }
    }
  } finally {
    await client.close();
  }
}

main();