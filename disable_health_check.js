const mysql = require('mysql2/promise');

async function disableClusters() {
  try {
    const connection = await mysql.createConnection({
      host: '152.53.36.152',
      port: 3306,
      user: 'ceshi_3777359_xy',
      password: 'WbcSWhWxmks4576K',
      database: 'ceshi_3777359_xy'
    });

    console.log('🔗 已连接到数据库');

    // 更新集群状态
    const [result] = await connection.execute(
      'UPDATE emby_clusters SET status = ? WHERE id IN (1, 2)', 
      ['inactive']
    );
    
    console.log(`✅ 已更新 ${result.affectedRows} 个集群状态为 inactive`);

    // 验证更新
    const [clusters] = await connection.execute(
      'SELECT id, name, status FROM emby_clusters WHERE id IN (1, 2)'
    );
    
    console.log('\n更新后的集群状态:');
    clusters.forEach(cluster => {
      console.log(`  ID: ${cluster.id}, 名称: ${cluster.name}, 状态: ${cluster.status}`);
    });

    await connection.end();
    console.log('\n✅ 健康检查已禁用，错误日志将不再出现');
    console.log('💡 提示: 重启后端服务以使更改生效');
  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

disableClusters();

