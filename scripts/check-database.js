const mysql = require('mysql2/promise');

async function checkDatabase() {
  const connection = await mysql.createConnection({
    host: '152.53.36.152',
    user: 'ceshi_3777359_xy',
    password: 'WbcSWhWxmks4576K',
    database: 'ceshi_3777359_xy'
  });

  console.log('✅ 数据库连接成功\n');

  // 检查 emby_clusters 表
  console.log('📊 检查 emby_clusters 表结构:');
  const [clustersColumns] = await connection.query('DESCRIBE emby_clusters');
  console.table(clustersColumns.map(col => ({
    字段: col.Field,
    类型: col.Type,
    允许空: col.Null,
    键: col.Key,
    默认值: col.Default
  })));

  // 检查 sync_failures 表
  console.log('\n📊 检查 sync_failures 表结构:');
  try {
    const [syncColumns] = await connection.query('DESCRIBE sync_failures');
    console.table(syncColumns.map(col => ({
      字段: col.Field,
      类型: col.Type,
      允许空: col.Null,
      键: col.Key,
      默认值: col.Default
    })));
  } catch (error) {
    console.log('⚠️  sync_failures 表不存在，需要创建');
  }

  // 检查现有集群数据
  console.log('\n📋 现有集群数据:');
  const [clusters] = await connection.query('SELECT id, name, url, status, is_online FROM emby_clusters');
  console.table(clusters);

  // 检查同步失败记录
  console.log('\n📋 同步失败记录:');
  try {
    const [failures] = await connection.query('SELECT * FROM sync_failures LIMIT 10');
    if (failures.length > 0) {
      console.table(failures);
    } else {
      console.log('✅ 没有同步失败记录');
    }
  } catch (error) {
    console.log('⚠️  无法查询 sync_failures 表');
  }

  await connection.end();
  console.log('\n✅ 数据库检查完成');
}

checkDatabase().catch(console.error);

