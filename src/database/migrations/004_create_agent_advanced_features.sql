-- 创建代理提现表
CREATE TABLE IF NOT EXISTS `agent_withdrawals` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `agent_id` int unsigned NOT NULL COMMENT '代理ID',
  `amount` decimal(10,2) NOT NULL COMMENT '提现金额',
  `status` enum('pending','approved','rejected','completed','failed') DEFAULT 'pending' COMMENT '状态',
  `withdrawal_method` varchar(50) DEFAULT NULL COMMENT '提现方式',
  `account_info` text COMMENT '账户信息',
  `notes` text COMMENT '申请备注',
  `admin_notes` text COMMENT '管理员备注',
  `transaction_id` varchar(100) DEFAULT NULL COMMENT '交易ID',
  `approved_at` datetime DEFAULT NULL COMMENT '审核时间',
  `approved_by` int unsigned DEFAULT NULL COMMENT '审核人',
  `completed_at` datetime DEFAULT NULL COMMENT '完成时间',
  `fee` decimal(10,2) DEFAULT 0.00 COMMENT '手续费',
  `actual_amount` decimal(10,2) DEFAULT NULL COMMENT '实际到账金额',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_status` (`status`),
  KEY `idx_approved_by` (`approved_by`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代理提现表';

-- 创建代理结算表
CREATE TABLE IF NOT EXISTS `agent_settlements` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `agent_id` int unsigned NOT NULL COMMENT '代理ID',
  `commission_amount` decimal(10,2) NOT NULL COMMENT '佣金金额',
  `settlement_date` date NOT NULL COMMENT '结算日期',
  `period_start` date NOT NULL COMMENT '结算周期开始',
  `period_end` date NOT NULL COMMENT '结算周期结束',
  `status` enum('pending','settled','cancelled') DEFAULT 'pending' COMMENT '状态',
  `settlement_reason` text COMMENT '结算原因',
  `settled_by` int unsigned DEFAULT NULL COMMENT '结算人',
  `settled_at` datetime DEFAULT NULL COMMENT '结算时间',
  `settlement_details` json DEFAULT NULL COMMENT '结算详情',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_settlement_date` (`settlement_date`),
  KEY `idx_status` (`status`),
  KEY `idx_settled_by` (`settled_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代理结算表';

-- 创建邀请码管理表
CREATE TABLE IF NOT EXISTS `agent_invitation_codes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `agent_id` int unsigned NOT NULL COMMENT '代理ID',
  `invitation_code` varchar(20) NOT NULL COMMENT '邀请码',
  `status` enum('active','inactive','expired') DEFAULT 'active' COMMENT '状态',
  `max_uses` int DEFAULT 1 COMMENT '最大使用次数',
  `current_uses` int DEFAULT 0 COMMENT '当前使用次数',
  `expires_at` datetime DEFAULT NULL COMMENT '过期时间',
  `deactivated_at` datetime DEFAULT NULL COMMENT '作废时间',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invitation_code` (`invitation_code`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_status` (`status`),
  KEY `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代理邀请码表';

-- 修改agent_commissions表，添加结算相关字段
ALTER TABLE `agent_commissions` 
ADD COLUMN `settled_at` datetime DEFAULT NULL COMMENT '结算时间' AFTER `created_at`,
ADD KEY `idx_status_settled` (`status`, `settled_at`);

-- 修改wallet_accounts表，添加冻结余额字段
ALTER TABLE `wallet_accounts` 
ADD COLUMN `frozen_balance` decimal(10,2) DEFAULT 0.00 COMMENT '冻结余额' AFTER `balance`;

-- 创建代理行为监控表
CREATE TABLE IF NOT EXISTS `agent_behavior_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `agent_id` int unsigned NOT NULL COMMENT '代理ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `behavior_type` varchar(50) NOT NULL COMMENT '行为类型',
  `behavior_data` json DEFAULT NULL COMMENT '行为数据',
  `risk_score` int DEFAULT 0 COMMENT '风险评分',
  `is_suspicious` boolean DEFAULT false COMMENT '是否可疑',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_agent_id` (`agent_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_behavior_type` (`behavior_type`),
  KEY `idx_risk_score` (`risk_score`),
  KEY `idx_is_suspicious` (`is_suspicious`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代理行为监控表';

-- 创建代理等级配置表
CREATE TABLE IF NOT EXISTS `agent_level_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `level` int NOT NULL COMMENT '代理等级',
  `level_name` varchar(50) NOT NULL COMMENT '等级名称',
  `commission_rate` decimal(5,2) NOT NULL COMMENT '佣金比例',
  `min_monthly_sales` decimal(10,2) DEFAULT 0.00 COMMENT '最低月销售额',
  `min_team_size` int DEFAULT 0 COMMENT '最小团队规模',
  `upgrade_requirements` json DEFAULT NULL COMMENT '升级要求',
  `benefits` json DEFAULT NULL COMMENT '等级权益',
  `is_active` boolean DEFAULT true COMMENT '是否启用',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_level` (`level`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='代理等级配置表';

-- 插入默认代理等级配置
INSERT INTO `agent_level_configs` (`level`, `level_name`, `commission_rate`, `min_monthly_sales`, `min_team_size`, `upgrade_requirements`, `benefits`) VALUES
(1, '初级代理', 5.00, 0.00, 0, '{"description": "新注册代理默认等级"}', '{"description": "基础佣金5%"}'),
(2, '中级代理', 8.00, 1000.00, 5, '{"monthly_sales": 1000, "team_size": 5}', '{"description": "佣金8%，专属客服"}'),
(3, '高级代理', 12.00, 5000.00, 20, '{"monthly_sales": 5000, "team_size": 20}', '{"description": "佣金12%，优先结算"}'),
(4, '金牌代理', 15.00, 10000.00, 50, '{"monthly_sales": 10000, "team_size": 50}', '{"description": "佣金15%，专属经理"}'),
(5, '钻石代理', 20.00, 50000.00, 100, '{"monthly_sales": 50000, "team_size": 100}', '{"description": "佣金20%，最高权限"}')
