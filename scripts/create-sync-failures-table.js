const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function createTable() {
  const connection = await mysql.createConnection({
    host: '152.53.36.152',
    user: 'ceshi_3777359_xy',
    password: 'WbcSWhWxmks4576K',
    database: 'ceshi_3777359_xy'
  });

  try {
    const sql = fs.readFileSync(
      path.join(__dirname, '../migrations/20250101000000_create_sync_failures_table.sql'),
      'utf8'
    );

    console.log('Creating sync_failures table...');
    await connection.query(sql);
    console.log('✅ Table created successfully!');
  } catch (error) {
    console.error('❌ Error creating table:', error.message);
  } finally {
    await connection.end();
  }
}

createTable();

