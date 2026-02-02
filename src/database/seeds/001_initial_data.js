const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Clear existing entries
  await knex('wallet_transactions').del();
  await knex('wallet_accounts').del();
  await knex('recharge_orders').del();
  await knex('agent_invitations').del();
  await knex('agent_commissions').del();
  await knex('agent_profiles').del();
  await knex('orders').del();
  await knex('emby_accounts').del();
  await knex('plans').del();
  await knex('users').del();

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('admin123456', 12);
  const [adminUserId] = await knex('users').insert({
    email: 'admin@emby.local',
    password_hash: adminPasswordHash,
    role: 'admin',
    status: 'active'
  });

  // Create test agent user
  const agentPasswordHash = await bcrypt.hash('agent123456', 12);
  const [agentUserId] = await knex('users').insert({
    email: 'agent@emby.local',
    password_hash: agentPasswordHash,
    role: 'agent',
    status: 'active'
  });

  // Create test regular user
  const userPasswordHash = await bcrypt.hash('user123456', 12);
  const [regularUserId] = await knex('users').insert({
    email: 'user@emby.local',
    password_hash: userPasswordHash,
    role: 'user',
    status: 'active'
  });

  // Create plans
  const planIds = await knex('plans').insert([
    {
      name: '月度会员',
      description: '30天Emby会员服务',
      price: 15.00,
      duration_days: 30,
      max_devices: 2,
      features: JSON.stringify(['高清播放', '2个设备', '无广告']),
      status: 'active'
    },
    {
      name: '季度会员',
      description: '90天Emby会员服务',
      price: 40.00,
      duration_days: 90,
      max_devices: 3,
      features: JSON.stringify(['高清播放', '3个设备', '无广告', '优先支持']),
      status: 'active'
    },
    {
      name: '年度会员',
      description: '365天Emby会员服务',
      price: 120.00,
      duration_days: 365,
      max_devices: 5,
      features: JSON.stringify(['4K播放', '5个设备', '无广告', '优先支持', '独享线路']),
      status: 'active'
    }
  ]);

  // Create agent profile
  const [agentProfileId] = await knex('agent_profiles').insert({
    user_id: agentUserId,
    level: 1,
    commission_rate: 0.1000,
    status: 'active'
  });

  // Create agent invitation
  await knex('agent_invitations').insert({
    agent_id: agentProfileId,
    invite_code: 'AGENT001',
    invite_link: 'https://emby.local/register?invite=AGENT001',
    used_count: 0
  });

  // Create wallet accounts
  await knex('wallet_accounts').insert([
    {
      user_id: adminUserId,
      role_type: 'user',
      balance: 1000.00,
      frozen_balance: 0.00,
      currency: 'CNY',
      status: 'normal'
    },
    {
      user_id: agentUserId,
      role_type: 'user',
      balance: 500.00,
      frozen_balance: 0.00,
      currency: 'CNY',
      status: 'normal'
    },
    {
      user_id: agentUserId,
      role_type: 'agent',
      balance: 100.00,
      frozen_balance: 0.00,
      currency: 'CNY',
      status: 'normal'
    },
    {
      user_id: regularUserId,
      role_type: 'user',
      balance: 50.00,
      frozen_balance: 0.00,
      currency: 'CNY',
      status: 'normal'
    }
  ]);

  console.log('✅ Initial seed data created successfully');
  console.log('👤 Admin user: admin@emby.local / admin123456');
  console.log('🤝 Agent user: agent@emby.local / agent123456');
  console.log('👥 Regular user: user@emby.local / user123456');
};
