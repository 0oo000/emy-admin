-- 创建抽奖活动表
CREATE TABLE IF NOT EXISTS `lotteries` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '活动标题',
  `description` text NOT NULL COMMENT '活动描述',
  `type` enum('instant','scheduled','periodic') DEFAULT 'instant' COMMENT '抽奖类型',
  `status` enum('draft','active','paused','completed','cancelled') DEFAULT 'draft' COMMENT '状态',
  `participation_method` enum('free','paid','points','invitation') DEFAULT 'free' COMMENT '参与方式',
  `participation_cost` decimal(10,2) DEFAULT 0.00 COMMENT '参与费用',
  `max_participants` int NOT NULL COMMENT '最大参与人数',
  `current_participants` int DEFAULT 0 COMMENT '当前参与人数',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `duration_minutes` int DEFAULT NULL COMMENT '持续时间(分钟)',
  `auto_draw` boolean DEFAULT false COMMENT '自动开奖',
  `allow_multiple_entries` boolean DEFAULT false COMMENT '允许多次参与',
  `max_entries_per_user` int DEFAULT 1 COMMENT '每人最多参与次数',
  `eligible_user_levels` json DEFAULT NULL COMMENT '符合条件的用户等级',
  `rules` text DEFAULT NULL COMMENT '抽奖规则',
  `telegram_channel` varchar(100) DEFAULT NULL COMMENT 'Telegram频道',
  `require_telegram_join` boolean DEFAULT false COMMENT '需要加入TG频道',
  `commit_hash` varchar(64) DEFAULT NULL COMMENT 'Commit哈希',
  `reveal_secret` varchar(64) DEFAULT NULL COMMENT 'Reveal密钥',
  `drawn_at` datetime DEFAULT NULL COMMENT '开奖时间',
  `created_by` int unsigned NOT NULL COMMENT '创建者',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_type` (`type`),
  KEY `idx_participation_method` (`participation_method`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_end_time` (`end_time`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖活动表';

-- 创建抽奖奖品表
CREATE TABLE IF NOT EXISTS `lottery_prizes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lottery_id` int unsigned NOT NULL COMMENT '抽奖活动ID',
  `name` varchar(100) NOT NULL COMMENT '奖品名称',
  `description` text DEFAULT NULL COMMENT '奖品描述',
  `type` enum('emby_account','balance','subscription','physical','coupon') NOT NULL COMMENT '奖品类型',
  `value` varchar(100) DEFAULT NULL COMMENT '奖品价值',
  `quantity` int NOT NULL COMMENT '奖品数量',
  `remaining_quantity` int NOT NULL COMMENT '剩余数量',
  `probability` decimal(5,2) NOT NULL COMMENT '中奖概率(%)',
  `image_url` varchar(500) DEFAULT NULL COMMENT '奖品图片',
  `is_grand_prize` boolean DEFAULT false COMMENT '是否大奖',
  `display_order` int DEFAULT 0 COMMENT '显示顺序',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lottery_id` (`lottery_id`),
  KEY `idx_type` (`type`),
  KEY `idx_probability` (`probability`),
  KEY `idx_display_order` (`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖奖品表';

-- 创建抽奖参与者表
CREATE TABLE IF NOT EXISTS `lottery_participants` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lottery_id` int unsigned NOT NULL COMMENT '抽奖活动ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `entries` int DEFAULT 1 COMMENT '参与次数',
  `telegram_username` varchar(50) DEFAULT NULL COMMENT 'Telegram用户名',
  `referral_code` varchar(20) DEFAULT NULL COMMENT '推荐码',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text DEFAULT NULL COMMENT '用户代理',
  `participated_at` datetime NOT NULL COMMENT '参与时间',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lottery_user` (`lottery_id`, `user_id`),
  KEY `idx_lottery_id` (`lottery_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_participated_at` (`participated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖参与者表';

-- 创建抽奖中奖者表
CREATE TABLE IF NOT EXISTS `lottery_winners` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lottery_id` int unsigned NOT NULL COMMENT '抽奖活动ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `prize_id` int unsigned NOT NULL COMMENT '奖品ID',
  `winning_number` int NOT NULL COMMENT '中奖号码',
  `is_claimed` boolean DEFAULT false COMMENT '是否已领取',
  `claimed_at` datetime DEFAULT NULL COMMENT '领取时间',
  `delivery_address` text DEFAULT NULL COMMENT '收货地址',
  `contact_info` varchar(200) DEFAULT NULL COMMENT '联系方式',
  `notes` text DEFAULT NULL COMMENT '备注',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lottery_id` (`lottery_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_prize_id` (`prize_id`),
  KEY `idx_is_claimed` (`is_claimed`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖中奖者表';

-- 创建抽奖开奖记录表
CREATE TABLE IF NOT EXISTS `lottery_draws` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `lottery_id` int unsigned NOT NULL COMMENT '抽奖活动ID',
  `commit_hash` varchar(64) NOT NULL COMMENT 'Commit哈希',
  `reveal_secret` varchar(64) NOT NULL COMMENT 'Reveal密钥',
  `random_seed` varchar(64) NOT NULL COMMENT '随机种子',
  `draw_algorithm` varchar(50) NOT NULL COMMENT '抽奖算法',
  `draw_data` json NOT NULL COMMENT '抽奖数据',
  `drawn_by` int unsigned DEFAULT NULL COMMENT '开奖人',
  `drawn_at` datetime NOT NULL COMMENT '开奖时间',
  `is_verified` boolean DEFAULT false COMMENT '是否已验证',
  `verification_data` json DEFAULT NULL COMMENT '验证数据',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lottery_id` (`lottery_id`),
  KEY `idx_drawn_by` (`drawn_by`),
  KEY `idx_drawn_at` (`drawn_at`),
  KEY `idx_is_verified` (`is_verified`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖开奖记录表';

-- 创建抽奖模板表
CREATE TABLE IF NOT EXISTS `lottery_templates` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '模板名称',
  `description` text DEFAULT NULL COMMENT '模板描述',
  `template_data` json NOT NULL COMMENT '模板数据',
  `is_active` boolean DEFAULT true COMMENT '是否启用',
  `usage_count` int DEFAULT 0 COMMENT '使用次数',
  `created_by` int unsigned NOT NULL COMMENT '创建者',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_usage_count` (`usage_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='抽奖模板表';

-- 插入默认抽奖模板
INSERT INTO `lottery_templates` (`name`, `description`, `template_data`, `created_by`) VALUES
('免费体验抽奖', '新用户免费参与的体验抽奖', 
'{"title":"新用户体验抽奖","description":"欢迎新用户，免费参与抽奖赢取奖品！","type":"instant","participation_method":"free","participation_cost":0,"max_participants":100,"auto_draw":true,"allow_multiple_entries":false,"max_entries_per_user":1,"prizes":[{"name":"Emby账户1个月","type":"emby_account","value":"30","quantity":5,"probability":5},{"name":"余额10元","type":"balance","value":"10","quantity":10,"probability":10},{"name":"谢谢参与","type":"coupon","value":"0","quantity":85,"probability":85}]}', 1),

('付费抽奖活动', '付费参与的高价值抽奖活动', 
'{"title":"高价值付费抽奖","description":"付费参与，奖品丰厚！","type":"scheduled","participation_method":"paid","participation_cost":5,"max_participants":200,"auto_draw":false,"allow_multiple_entries":true,"max_entries_per_user":10,"prizes":[{"name":"Emby账户1年","type":"emby_account","value":"365","quantity":1,"probability":0.5},{"name":"Emby账户6个月","type":"emby_account","value":"180","quantity":2,"probability":1},{"name":"余额50元","type":"balance","value":"50","quantity":5,"probability":2.5},{"name":"余额20元","type":"balance","value":"20","quantity":10,"probability":5},{"name":"余额10元","type":"balance","value":"10","quantity":20,"probability":10},{"name":"谢谢参与","type":"coupon","value":"0","quantity":162,"probability":81}]}', 1),

('节日特别抽奖', '节日期间的特别抽奖活动', 
'{"title":"节日特别抽奖","description":"节日特别活动，奖品升级！","type":"scheduled","participation_method":"free","participation_cost":0,"max_participants":500,"auto_draw":false,"allow_multiple_entries":false,"max_entries_per_user":1,"require_telegram_join":true,"prizes":[{"name":"Emby账户3个月","type":"emby_account","value":"90","quantity":3,"probability":0.6},{"name":"Emby账户1个月","type":"emby_account","value":"30","quantity":10,"probability":2},{"name":"余额30元","type":"balance","value":"30","quantity":15,"probability":3},{"name":"余额15元","type":"balance","value":"15","quantity":25,"probability":5},{"name":"余额5元","type":"balance","value":"5","quantity":50,"probability":10},{"name":"谢谢参与","type":"coupon","value":"0","quantity":397,"probability":79.4}]}', 1);

-- 创建抽奖统计视图
CREATE OR REPLACE VIEW `lottery_statistics_view` AS
SELECT 
  l.id,
  l.title,
  l.status,
  l.type,
  l.participation_method,
  l.participation_cost,
  l.max_participants,
  COUNT(DISTINCT lp.user_id) as participant_count,
  SUM(lp.entries) as total_entries,
  COUNT(DISTINCT lw.id) as winner_count,
  SUM(CASE WHEN lw.is_claimed = true THEN 1 ELSE 0 END) as claimed_count,
  SUM(CASE WHEN l.participation_method = 'paid' THEN l.participation_cost * lp.entries ELSE 0 END) as total_revenue,
  l.created_at,
  l.drawn_at
FROM lotteries l
LEFT JOIN lottery_participants lp ON l.id = lp.lottery_id
LEFT JOIN lottery_winners lw ON l.id = lw.lottery_id
GROUP BY l.id, l.title, l.status, l.type, l.participation_method, l.participation_cost, l.max_participants, l.created_at, l.drawn_at;

-- 创建用户抽奖统计视图
CREATE OR REPLACE VIEW `user_lottery_statistics_view` AS
SELECT 
  u.id as user_id,
  u.email,
  COUNT(DISTINCT lp.lottery_id) as participated_lotteries,
  SUM(lp.entries) as total_entries,
  COUNT(DISTINCT lw.id) as total_wins,
  SUM(CASE WHEN lw.is_claimed = true THEN 1 ELSE 0 END) as claimed_wins,
  SUM(CASE WHEN l.participation_method = 'paid' THEN l.participation_cost * lp.entries ELSE 0 END) as total_spent
FROM users u
LEFT JOIN lottery_participants lp ON u.id = lp.user_id
LEFT JOIN lottery_winners lw ON u.id = lw.user_id
LEFT JOIN lotteries l ON lp.lottery_id = l.id
GROUP BY u.id, u.email;

-- 创建奖品统计视图
CREATE OR REPLACE VIEW `prize_statistics_view` AS
SELECT 
  lpr.type as prize_type,
  COUNT(DISTINCT lpr.id) as total_prizes,
  SUM(lpr.quantity) as total_quantity,
  SUM(lpr.remaining_quantity) as remaining_quantity,
  COUNT(DISTINCT lw.id) as distributed_count,
  AVG(lpr.probability) as avg_probability
FROM lottery_prizes lpr
LEFT JOIN lottery_winners lw ON lpr.id = lw.prize_id
GROUP BY lpr.type;

-- 添加外键约束
ALTER TABLE `lottery_prizes` ADD CONSTRAINT `fk_lottery_prizes_lottery` FOREIGN KEY (`lottery_id`) REFERENCES `lotteries` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_participants` ADD CONSTRAINT `fk_lottery_participants_lottery` FOREIGN KEY (`lottery_id`) REFERENCES `lotteries` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_participants` ADD CONSTRAINT `fk_lottery_participants_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_winners` ADD CONSTRAINT `fk_lottery_winners_lottery` FOREIGN KEY (`lottery_id`) REFERENCES `lotteries` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_winners` ADD CONSTRAINT `fk_lottery_winners_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_winners` ADD CONSTRAINT `fk_lottery_winners_prize` FOREIGN KEY (`prize_id`) REFERENCES `lottery_prizes` (`id`) ON DELETE CASCADE;
ALTER TABLE `lottery_draws` ADD CONSTRAINT `fk_lottery_draws_lottery` FOREIGN KEY (`lottery_id`) REFERENCES `lotteries` (`id`) ON DELETE CASCADE;
