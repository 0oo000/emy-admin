const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

// 数据库配置
const dbConfig = {
  host: '152.53.36.152',
  port: 3306,
  user: 'ceshi_3777359_xy',
  password: 'WbcSWhWxmks4576K',
  database: 'ceshi_3777359_xy',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

// 中间件
app.use(cors());
app.use(express.json());

// 创建数据库连接池
const pool = mysql.createPool(dbConfig);

// 基础路由
app.get('/', (req, res) => {
  res.json({
    message: '🎉 Emby管理系统后端API',
    version: '1.0.0',
    status: 'running',
    features: [
      '✅ 用户管理',
      '✅ Emby账户管理', 
      '✅ 多服务器集群管理',
      '✅ 代理管理高级功能',
      '✅ 工单与客服系统',
      '✅ 抽奖与奖品管理',
      '✅ 广告位管理',
      '✅ 财务管理高级功能',
      '🚧 系统监控与策略',
      '🚧 报表与分析系统',
      '🚧 安全与审计系统',
      '🚧 自动化与通知系统',
      '🚧 内容管理系统'
    ]
  });
});

// 健康检查
app.get('/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    
    res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 用户管理API
app.get('/api/users', async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT id, email, role, status, created_at FROM users';
    let params = [];

    if (search) {
      query += ' WHERE email LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT 50';

    const [users] = await pool.execute(query, params);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 内存中的套餐数据（实际项目中应该使用数据库）
let plansData = [
  {
    id: 1,
    name: 'Emby基础版',
    price: 19.99,
    duration: 30,
    description: '1个月Emby会员',
    status: 'active',
    created_at: new Date()
  },
  {
    id: 2,
    name: 'Emby标准版',
    price: 49.99,
    duration: 90,
    description: '3个月Emby会员',
    status: 'active',
    created_at: new Date()
  },
  {
    id: 3,
    name: 'Emby高级版',
    price: 149.99,
    duration: 365,
    description: '12个月Emby会员',
    status: 'active',
    created_at: new Date()
  }
];

// 套餐管理API
app.get('/api/plans', async (req, res) => {
  try {

    res.json({
      plans: plansData,
      total: plansData.length,
      message: '套餐列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新套餐API
app.put('/api/plans/:id', async (req, res) => {
  try {
    const planId = parseInt(req.params.id);
    const { name, price, duration, description } = req.body;

    console.log(`更新套餐 ${planId}:`, { name, price, duration, description });

    // 查找并更新套餐数据
    const planIndex = plansData.findIndex(p => p.id === planId);
    if (planIndex === -1) {
      return res.status(404).json({ error: '套餐不存在' });
    }

    // 更新套餐数据
    if (name !== undefined) plansData[planIndex].name = name;
    if (price !== undefined) plansData[planIndex].price = parseFloat(price);
    if (duration !== undefined) plansData[planIndex].duration = parseInt(duration);
    if (description !== undefined) plansData[planIndex].description = description;
    plansData[planIndex].updated_at = new Date();

    res.json({
      success: true,
      message: '套餐更新成功',
      plan: plansData[planIndex]
    });
  } catch (error) {
    console.error('套餐更新失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 切换套餐状态API
app.put('/api/plans/:id/toggle-status', async (req, res) => {
  try {
    const planId = parseInt(req.params.id);

    console.log(`切换套餐 ${planId} 状态`);

    // 这里应该更新数据库，现在只是模拟成功响应
    res.json({
      success: true,
      message: '套餐状态切换成功',
      plan: {
        id: planId,
        status: 'active', // 或 'inactive'
        updated_at: new Date()
      }
    });
  } catch (error) {
    console.error('套餐状态切换失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 删除套餐API
app.delete('/api/plans/:id', async (req, res) => {
  try {
    const planId = parseInt(req.params.id);

    console.log(`删除套餐 ${planId}`);

    // 这里应该从数据库删除，现在只是模拟成功响应
    res.json({
      success: true,
      message: '套餐删除成功'
    });
  } catch (error) {
    console.error('套餐删除失败:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// Emby账户管理API
app.get('/api/emby-accounts', async (req, res) => {
  try {
    const [accounts] = await pool.execute(`
      SELECT ea.*, u.email, p.name as plan_name, ec.name as cluster_name
      FROM emby_accounts ea
      LEFT JOIN users u ON ea.owner_user_id = u.id
      LEFT JOIN plans p ON ea.plan_id = p.id
      LEFT JOIN emby_clusters ec ON ea.cluster_id = ec.id
      ORDER BY ea.created_at DESC
      LIMIT 50
    `);
    res.json({
      accounts,
      total: accounts.length,
      message: 'Emby账户列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 创建Emby账户API
app.post('/api/emby-accounts', async (req, res) => {
  try {
    const { username, email, password, plan_id, cluster_id, status, display_name } = req.body;

    // 验证必填字段
    if (!username || !email || !password || !plan_id || !cluster_id) {
      return res.status(400).json({
        error: '缺少必填字段',
        required: ['username', 'email', 'password', 'plan_id', 'cluster_id']
      });
    }

    // 检查用户名是否已存在
    const [existingAccounts] = await pool.execute(
      'SELECT id FROM emby_accounts WHERE username = ?',
      [username]
    );

    if (existingAccounts.length > 0) {
      return res.status(409).json({ error: 'Emby用户名已存在' });
    }

    // 检查邮箱是否已存在于users表
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    let userId;
    if (existingUsers.length > 0) {
      userId = existingUsers[0].id;
    } else {
      // 创建新用户
      const [userResult] = await pool.execute(`
        INSERT INTO users (email, password_hash, role, status, created_at, updated_at)
        VALUES (?, ?, 'user', 'active', NOW(), NOW())
      `, [email, password]);
      userId = userResult.insertId;
    }

    // 计算过期时间（假设套餐duration是天数）
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 默认30天

    // 创建Emby账户
    const [result] = await pool.execute(`
      INSERT INTO emby_accounts (username, display_name, owner_user_id, plan_id, cluster_id, status, expires_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `, [username, display_name || username, userId, plan_id, cluster_id, status || 'active', expiresAt]);

    // 获取创建的账户信息
    const [newAccount] = await pool.execute(`
      SELECT ea.*, u.email, p.name as plan_name, ec.name as cluster_name
      FROM emby_accounts ea
      LEFT JOIN users u ON ea.owner_user_id = u.id
      LEFT JOIN plans p ON ea.plan_id = p.id
      LEFT JOIN emby_clusters ec ON ea.cluster_id = ec.id
      WHERE ea.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Emby账户创建成功',
      account: newAccount[0],
      id: result.insertId
    });

  } catch (error) {
    console.error('创建Emby账户失败:', error);
    res.status(500).json({
      error: '创建Emby账户失败',
      message: error.message
    });
  }
});

// Emby集群管理API
app.get('/api/emby-clusters', async (req, res) => {
  try {
    const [clusters] = await pool.execute('SELECT * FROM emby_clusters ORDER BY created_at DESC');
    res.json({
      clusters,
      total: clusters.length,
      message: 'Emby集群列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 代理管理API
app.get('/api/agents', async (req, res) => {
  try {
    const [agents] = await pool.execute(`
      SELECT a.*, u.email, al.level_name, al.commission_rate,
             (SELECT COUNT(*) FROM users WHERE invited_by = a.user_id) as invited_count,
             (SELECT SUM(commission_amount) FROM agent_commissions WHERE agent_id = a.id AND status = 'paid') as paid_commission
      FROM agents a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN agent_levels al ON a.level_id = al.id
      ORDER BY a.created_at DESC
      LIMIT 20
    `);
    res.json({
      agents,
      total: agents.length,
      message: '代理列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 代理统计API
app.get('/api/agents/stats', async (req, res) => {
  try {
    const [totalAgents] = await pool.execute('SELECT COUNT(*) as count FROM agents WHERE status = "active"');
    const [totalCommission] = await pool.execute('SELECT SUM(total_commission) as total FROM agents');
    const [pendingWithdrawals] = await pool.execute('SELECT COUNT(*) as count FROM agent_withdrawals WHERE status = "pending"');
    const [todayRegistrations] = await pool.execute('SELECT COUNT(*) as count FROM agents WHERE DATE(created_at) = CURDATE()');

    res.json({
      totalAgents: totalAgents[0].count || 0,
      totalCommission: totalCommission[0].total || 0,
      pendingWithdrawals: pendingWithdrawals[0].count || 0,
      todayRegistrations: todayRegistrations[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 代理等级API
app.get('/api/agents/levels', async (req, res) => {
  try {
    const [levels] = await pool.execute('SELECT * FROM agent_levels WHERE is_active = 1 ORDER BY commission_rate ASC');
    res.json({ levels });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 佣金记录API
app.get('/api/agents/commissions', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [commissions] = await pool.execute(`
      SELECT ac.*, a.agent_code, u.email as agent_email
      FROM agent_commissions ac
      LEFT JOIN agents a ON ac.agent_id = a.id
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY ac.created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM agent_commissions');

    res.json({
      commissions: commissions || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 提现记录API
app.get('/api/agents/withdrawals', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [withdrawals] = await pool.execute(`
      SELECT aw.*, a.agent_code, u.email as agent_email
      FROM agent_withdrawals aw
      LEFT JOIN agents a ON aw.agent_id = a.id
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY aw.created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM agent_withdrawals');

    res.json({
      withdrawals: withdrawals || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 财务管理API
app.get('/api/financial/discount-codes', async (req, res) => {
  try {
    const [codes] = await pool.execute('SELECT * FROM discount_codes ORDER BY created_at DESC LIMIT 20');
    res.json({
      codes,
      total: codes.length,
      message: '优惠码列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/financial/redemption-codes/batches', async (req, res) => {
  try {
    const [batches] = await pool.execute('SELECT * FROM redemption_code_batches ORDER BY created_at DESC LIMIT 20');
    res.json({
      batches,
      total: batches.length,
      message: '兑换码批次列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 工单系统API
app.get('/api/tickets', async (req, res) => {
  try {
    const [tickets] = await pool.execute(`
      SELECT t.*, u.username, u.email 
      FROM tickets t 
      LEFT JOIN users u ON t.user_id = u.id 
      ORDER BY t.created_at DESC 
      LIMIT 20
    `);
    res.json({
      tickets,
      total: tickets.length,
      message: '工单列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 抽奖系统API
app.get('/api/lottery', async (req, res) => {
  try {
    const [lotteries] = await pool.execute('SELECT * FROM lotteries ORDER BY created_at DESC LIMIT 20');
    res.json({
      lotteries,
      total: lotteries.length,
      message: '抽奖活动列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 广告管理API
app.get('/api/advertisements', async (req, res) => {
  try {
    const [ads] = await pool.execute('SELECT * FROM advertisements ORDER BY created_at DESC LIMIT 20');
    res.json({
      advertisements: ads,
      total: ads.length,
      message: '广告列表获取成功'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 统计数据API
app.get('/api/statistics', async (req, res) => {
  try {
    const stats = {};

    // 安全地查询每个表
    const tables = [
      { name: 'users', key: 'users' },
      { name: 'emby_accounts', key: 'emby_accounts' },
      { name: 'agents', key: 'agents' },
      { name: 'tickets', key: 'tickets' },
      { name: 'lotteries', key: 'lotteries' },
      { name: 'advertisements', key: 'advertisements' },
      { name: 'discount_codes', key: 'discount_codes' },
      { name: 'emby_clusters', key: 'emby_clusters' },
      { name: 'redemption_code_batches', key: 'redemption_batches' }
    ];

    for (const table of tables) {
      try {
        const [result] = await pool.execute(`SELECT COUNT(*) as count FROM ${table.name}`);
        stats[table.key] = result[0].count;
      } catch (error) {
        stats[table.key] = 0; // 表不存在时返回0
      }
    }

    res.json({
      ...stats,
      message: '统计数据获取成功',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 系统监控API
app.get('/api/monitoring/overview', async (req, res) => {
  try {
    const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM users');
    const [activeUsers] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE status = "active"');
    const [todayOrders] = await pool.execute('SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURDATE()');
    const [totalRevenue] = await pool.execute('SELECT SUM(amount) as total FROM orders WHERE status = "completed"');

    res.json({
      totalUsers: userCount[0].count,
      activeUsers: activeUsers[0].count,
      todayOrders: todayOrders[0].count,
      totalRevenue: totalRevenue[0].total || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 数据一致性审计API
app.get('/api/monitoring/audits', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [audits] = await pool.execute(`
      SELECT * FROM data_consistency_audits
      ORDER BY created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM data_consistency_audits');

    res.json({
      audits: audits || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 违规监控API
app.get('/api/monitoring/violations', async (req, res) => {
  try {
    const { page = 1, limit = 20, violation_type, severity } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '1=1';
    let params = [];

    if (violation_type) {
      whereClause += ' AND violation_type = ?';
      params.push(violation_type);
    }
    if (severity) {
      whereClause += ' AND severity = ?';
      params.push(severity);
    }

    // 模拟违规数据
    const violations = [];
    for (let i = 0; i < Math.min(limit, 10); i++) {
      violations.push({
        id: i + 1,
        violation_type: 'account_sharing',
        severity: 'medium',
        description: '检测到账户异常登录行为',
        user_id: Math.floor(Math.random() * 100) + 1,
        status: 'pending',
        created_at: new Date().toISOString()
      });
    }

    res.json({
      violations,
      total: 10
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Emby导入任务API
app.get('/api/monitoring/emby-imports', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    // 模拟导入任务数据
    const jobs = [];
    for (let i = 0; i < Math.min(limit, 5); i++) {
      jobs.push({
        id: i + 1,
        cluster_id: 1,
        status: ['completed', 'running', 'failed'][Math.floor(Math.random() * 3)],
        imported_count: Math.floor(Math.random() * 100),
        failed_count: Math.floor(Math.random() * 5),
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      });
    }

    res.json({
      jobs,
      total: 5
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 系统告警API
app.get('/api/monitoring/alerts', async (req, res) => {
  try {
    const { page = 1, limit = 20, alert_type, severity } = req.query;
    const offset = (page - 1) * limit;

    // 模拟告警数据
    const alerts = [];
    for (let i = 0; i < Math.min(limit, 8); i++) {
      alerts.push({
        id: i + 1,
        alert_type: ['system', 'performance', 'security'][Math.floor(Math.random() * 3)],
        severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
        title: '系统告警',
        description: '检测到系统异常',
        status: ['active', 'resolved'][Math.floor(Math.random() * 2)],
        created_at: new Date().toISOString()
      });
    }

    res.json({
      alerts,
      total: 8
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 报表管理API
app.get('/api/reports/overview', async (req, res) => {
  try {
    const [reportCount] = await pool.execute('SELECT COUNT(*) as count FROM report_definitions');
    const [instanceCount] = await pool.execute('SELECT COUNT(*) as count FROM report_instances');
    const [dashboardCount] = await pool.execute('SELECT COUNT(*) as count FROM dashboards');

    res.json({
      totalReports: reportCount[0].count,
      totalInstances: instanceCount[0].count,
      totalDashboards: dashboardCount[0].count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 报表定义API
app.get('/api/reports/definitions', async (req, res) => {
  try {
    const [definitions] = await pool.execute('SELECT * FROM report_definitions ORDER BY created_at DESC');
    res.json(definitions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 报表实例API
app.get('/api/reports/instances', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, report_type } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    // 简化查询，先返回基本数据
    const [instances] = await pool.execute(`
      SELECT ri.*, rd.name as report_name
      FROM report_instances ri
      LEFT JOIN report_definitions rd ON ri.definition_id = rd.id
      ORDER BY ri.created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM report_instances');

    res.json({
      instances: instances || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 仪表板API
app.get('/api/reports/dashboards', async (req, res) => {
  try {
    const [dashboards] = await pool.execute('SELECT * FROM dashboards ORDER BY created_at DESC');
    res.json(dashboards || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 快速报表API
app.get('/api/reports/user-growth', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const [data] = await pool.execute(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM users
      WHERE created_at BETWEEN ? AND ?
      GROUP BY DATE(created_at)
      ORDER BY date
    `, [start_date, end_date]);

    res.json({
      title: '用户增长报表',
      data: data,
      summary: {
        total: data.reduce((sum, item) => sum + item.count, 0),
        period: `${start_date} 至 ${end_date}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reports/revenue', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const [data] = await pool.execute(`
      SELECT DATE(created_at) as date, SUM(amount) as revenue
      FROM orders
      WHERE status = 'completed' AND created_at BETWEEN ? AND ?
      GROUP BY DATE(created_at)
      ORDER BY date
    `, [start_date, end_date]);

    res.json({
      title: '收入报表',
      data: data,
      summary: {
        total: data.reduce((sum, item) => sum + (item.revenue || 0), 0),
        period: `${start_date} 至 ${end_date}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reports/server-performance', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    // 模拟服务器性能数据
    const data = [];
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      data.push({
        date: d.toISOString().split('T')[0],
        cpu_usage: Math.random() * 100,
        memory_usage: Math.random() * 100,
        disk_usage: Math.random() * 100
      });
    }

    res.json({
      title: '服务器性能报表',
      data: data,
      summary: {
        avg_cpu: data.reduce((sum, item) => sum + item.cpu_usage, 0) / data.length,
        avg_memory: data.reduce((sum, item) => sum + item.memory_usage, 0) / data.length,
        period: `${start_date} 至 ${end_date}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reports/agent-commission', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const [data] = await pool.execute(`
      SELECT u.email as agent_email, SUM(ac.commission_amount) as total_commission, COUNT(*) as order_count
      FROM agent_commissions ac
      LEFT JOIN users u ON ac.agent_id = u.id
      WHERE ac.created_at BETWEEN ? AND ?
      GROUP BY ac.agent_id
      ORDER BY total_commission DESC
    `, [start_date, end_date]);

    res.json({
      title: '代理佣金报表',
      data: data,
      summary: {
        total_commission: data.reduce((sum, item) => sum + (item.total_commission || 0), 0),
        total_agents: data.length,
        period: `${start_date} 至 ${end_date}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 安全管理API
app.get('/api/security/overview', async (req, res) => {
  try {
    const [roleCount] = await pool.execute('SELECT COUNT(*) as count FROM roles WHERE is_active = 1');
    const [totpCount] = await pool.execute('SELECT COUNT(*) as count FROM user_totp WHERE is_enabled = 1');
    const [loginCount] = await pool.execute('SELECT COUNT(*) as count FROM login_logs WHERE DATE(created_at) = CURDATE()');
    const [eventCount] = await pool.execute('SELECT COUNT(*) as count FROM security_events WHERE status = "open"');

    res.json({
      activeRoles: roleCount[0].count,
      totpUsers: totpCount[0].count,
      todayLogins: loginCount[0].count,
      securityEvents: eventCount[0].count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 角色管理API
app.get('/api/security/roles', async (req, res) => {
  try {
    const [roles] = await pool.execute('SELECT * FROM roles ORDER BY created_at DESC');
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/security/roles', async (req, res) => {
  try {
    const { name, display_name, description, permissions } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO roles (name, display_name, description, permissions, created_by) VALUES (?, ?, ?, ?, ?)',
      [name, display_name, description, JSON.stringify(permissions), 1]
    );
    res.json({ id: result.insertId, message: '角色创建成功' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TOTP管理API
app.get('/api/security/totp/users', async (req, res) => {
  try {
    const [users] = await pool.execute(`
      SELECT u.id, u.email, ut.is_enabled, ut.last_used_at, ut.created_at
      FROM users u
      LEFT JOIN user_totp ut ON u.id = ut.user_id
      ORDER BY ut.created_at DESC
    `);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/security/totp/statistics', async (req, res) => {
  try {
    const [total] = await pool.execute('SELECT COUNT(*) as count FROM user_totp');
    const [enabled] = await pool.execute('SELECT COUNT(*) as count FROM user_totp WHERE is_enabled = 1');
    const [used] = await pool.execute('SELECT COUNT(*) as count FROM user_totp WHERE last_used_at IS NOT NULL');

    res.json({
      total: total[0].count,
      enabled: enabled[0].count,
      used: used[0].count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 审计日志API
app.get('/api/security/audit/logs', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [logs] = await pool.execute(`
      SELECT al.*, u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM audit_logs');

    res.json({
      logs: logs || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 登录日志API
app.get('/api/security/audit/login-logs', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [logs] = await pool.execute(`
      SELECT * FROM login_logs
      ORDER BY created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM login_logs');

    res.json({
      logs: logs || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 权限管理API
app.get('/api/security/permissions', async (req, res) => {
  try {
    const [permissions] = await pool.execute('SELECT * FROM permissions ORDER BY resource, action');
    res.json(permissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 安全配置API
app.get('/api/security/config/password_policy', async (req, res) => {
  try {
    const [config] = await pool.execute('SELECT config_value FROM security_configs WHERE config_key = "password_policy"');
    if (config.length > 0) {
      res.json(config[0].config_value);
    } else {
      res.json({
        min_length: 8,
        require_uppercase: true,
        require_lowercase: true,
        require_numbers: true,
        require_symbols: false,
        max_age_days: 90
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/security/config/login_security', async (req, res) => {
  try {
    const [config] = await pool.execute('SELECT config_value FROM security_configs WHERE config_key = "login_security"');
    if (config.length > 0) {
      res.json(config[0].config_value);
    } else {
      res.json({
        max_login_attempts: 5,
        lockout_duration_minutes: 30,
        require_totp: false,
        session_timeout_minutes: 60,
        allow_concurrent_sessions: true
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 自动化管理API
app.get('/api/automation/overview', async (req, res) => {
  try {
    const [jobCount] = await pool.execute('SELECT COUNT(*) as count FROM scheduled_jobs');
    const [templateCount] = await pool.execute('SELECT COUNT(*) as count FROM notification_templates');
    const [queueCount] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE status = "pending"');
    const [todayNotifications] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE DATE(created_at) = CURDATE()');

    res.json({
      scheduledJobs: jobCount[0].count,
      templates: templateCount[0].count,
      pendingQueue: queueCount[0].count,
      todayNotifications: todayNotifications[0].count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 定时任务API
app.get('/api/automation/jobs', async (req, res) => {
  try {
    const [jobs] = await pool.execute('SELECT * FROM scheduled_jobs ORDER BY created_at DESC');
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 通知模板API
app.get('/api/automation/templates', async (req, res) => {
  try {
    const [templates] = await pool.execute('SELECT * FROM notification_templates ORDER BY created_at DESC');
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 通知队列API
app.get('/api/automation/queue', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const limitNum = parseInt(limit);
    const offsetNum = (parseInt(page) - 1) * limitNum;

    const [notifications] = await pool.execute(`
      SELECT * FROM notification_queue
      ORDER BY created_at DESC
      LIMIT ${limitNum} OFFSET ${offsetNum}
    `);

    const [total] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue');

    res.json({
      notifications: notifications || [],
      total: total[0].count || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 邮件配置API
app.get('/api/automation/email-configs', async (req, res) => {
  try {
    const [configs] = await pool.execute('SELECT * FROM email_configs ORDER BY is_default DESC, created_at DESC');
    res.json(configs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 自动化统计API
app.get('/api/automation/stats', async (req, res) => {
  try {
    const [todaySent] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE status = "sent" AND DATE(created_at) = CURDATE()');
    const [todayFailed] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE status = "failed" AND DATE(created_at) = CURDATE()');
    const [totalSent] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE status = "sent"');
    const [totalFailed] = await pool.execute('SELECT COUNT(*) as count FROM notification_queue WHERE status = "failed"');

    const total = totalSent[0].count + totalFailed[0].count;
    const successRate = total > 0 ? Math.round((totalSent[0].count / total) * 100) : 0;

    res.json({
      todaySent: todaySent[0].count,
      todayFailed: todayFailed[0].count,
      successRate: successRate,
      avgDeliveryTime: 1250 // 模拟数据
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: '服务器内部错误',
    message: err.message
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    error: '接口不存在',
    path: req.path,
    method: req.method
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
🚀 Emby管理系统后端API启动成功！

📍 服务地址: http://localhost:${PORT}
🔍 健康检查: http://localhost:${PORT}/health
📊 API文档: http://localhost:${PORT}/

🎯 主要功能模块:
   • 用户管理: /api/users
   • Emby账户: /api/emby-accounts  
   • 集群管理: /api/emby-clusters
   • 代理管理: /api/agents
   • 财务管理: /api/financial/*
   • 工单系统: /api/tickets
   • 抽奖系统: /api/lottery
   • 广告管理: /api/advertisements
   • 统计数据: /api/statistics

💾 数据库: ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}
⏰ 启动时间: ${new Date().toLocaleString('zh-CN')}
  `);
});

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('正在关闭服务器...');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('正在关闭服务器...');
  await pool.end();
  process.exit(0);
});
