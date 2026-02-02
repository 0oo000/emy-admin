-- 创建工单表
CREATE TABLE IF NOT EXISTS `tickets` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `ticket_number` varchar(20) NOT NULL UNIQUE COMMENT '工单号',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `subject` varchar(200) NOT NULL COMMENT '主题',
  `description` text NOT NULL COMMENT '描述',
  `status` enum('open','in_progress','waiting_user','waiting_admin','resolved','closed') DEFAULT 'open' COMMENT '状态',
  `priority` enum('low','normal','high','urgent') DEFAULT 'normal' COMMENT '优先级',
  `category` enum('technical','billing','account','general','complaint') DEFAULT 'general' COMMENT '类别',
  `assigned_to` int unsigned DEFAULT NULL COMMENT '分配给',
  `first_response_at` datetime DEFAULT NULL COMMENT '首次回复时间',
  `resolved_at` datetime DEFAULT NULL COMMENT '解决时间',
  `closed_at` datetime DEFAULT NULL COMMENT '关闭时间',
  `tags` json DEFAULT NULL COMMENT '标签',
  `internal_notes` text DEFAULT NULL COMMENT '内部备注',
  `satisfaction_rating` int DEFAULT 0 COMMENT '满意度评分',
  `satisfaction_feedback` text DEFAULT NULL COMMENT '满意度反馈',
  `is_escalated` boolean DEFAULT false COMMENT '是否升级',
  `escalated_at` datetime DEFAULT NULL COMMENT '升级时间',
  `custom_fields` json DEFAULT NULL COMMENT '自定义字段',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ticket_number` (`ticket_number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_assigned_to` (`assigned_to`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_category` (`category`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_is_escalated` (`is_escalated`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单表';

-- 创建工单消息表
CREATE TABLE IF NOT EXISTS `ticket_messages` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `ticket_id` int unsigned NOT NULL COMMENT '工单ID',
  `user_id` int unsigned DEFAULT NULL COMMENT '用户ID',
  `message` text NOT NULL COMMENT '消息内容',
  `sender_type` enum('user','admin','system','telegram') DEFAULT 'user' COMMENT '发送者类型',
  `is_internal` boolean DEFAULT false COMMENT '是否内部消息',
  `metadata` json DEFAULT NULL COMMENT '元数据',
  `read_at` datetime DEFAULT NULL COMMENT '阅读时间',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticket_id` (`ticket_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_sender_type` (`sender_type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单消息表';

-- 创建工单附件表
CREATE TABLE IF NOT EXISTS `ticket_attachments` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `ticket_id` int unsigned DEFAULT NULL COMMENT '工单ID',
  `message_id` int unsigned DEFAULT NULL COMMENT '消息ID',
  `filename` varchar(255) NOT NULL COMMENT '文件名',
  `original_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `mime_type` varchar(100) NOT NULL COMMENT 'MIME类型',
  `file_size` int NOT NULL COMMENT '文件大小',
  `file_path` varchar(500) NOT NULL COMMENT '文件路径',
  `uploaded_by` int unsigned DEFAULT NULL COMMENT '上传者',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticket_id` (`ticket_id`),
  KEY `idx_message_id` (`message_id`),
  KEY `idx_uploaded_by` (`uploaded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单附件表';

-- 创建工单模板表
CREATE TABLE IF NOT EXISTS `ticket_templates` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '模板名称',
  `subject` varchar(200) NOT NULL COMMENT '主题模板',
  `content` text NOT NULL COMMENT '内容模板',
  `category` enum('technical','billing','account','general','complaint') DEFAULT 'general' COMMENT '类别',
  `is_active` boolean DEFAULT true COMMENT '是否启用',
  `usage_count` int DEFAULT 0 COMMENT '使用次数',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单模板表';

-- 创建工单自动化表
CREATE TABLE IF NOT EXISTS `ticket_automations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '自动化名称',
  `description` text DEFAULT NULL COMMENT '描述',
  `conditions` json NOT NULL COMMENT '触发条件',
  `actions` json NOT NULL COMMENT '执行动作',
  `is_active` boolean DEFAULT true COMMENT '是否启用',
  `execution_count` int DEFAULT 0 COMMENT '执行次数',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单自动化表';

-- 创建通知日志表
CREATE TABLE IF NOT EXISTS `notification_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `type` varchar(50) NOT NULL COMMENT '通知类型',
  `recipient_id` int unsigned DEFAULT NULL COMMENT '接收者ID',
  `ticket_id` int unsigned DEFAULT NULL COMMENT '工单ID',
  `status` enum('sent','failed','pending') DEFAULT 'pending' COMMENT '状态',
  `error_message` text DEFAULT NULL COMMENT '错误信息',
  `metadata` json DEFAULT NULL COMMENT '元数据',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_recipient_id` (`recipient_id`),
  KEY `idx_ticket_id` (`ticket_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知日志表';

-- 添加用户表的telegram_id字段
ALTER TABLE `users`
ADD COLUMN `telegram_id` varchar(50) DEFAULT NULL COMMENT 'Telegram用户ID' AFTER `email`,
ADD KEY `idx_telegram_id` (`telegram_id`);

-- 插入默认工单模板
INSERT INTO `ticket_templates` (`name`, `subject`, `content`, `category`) VALUES
('技术支持请求', '技术支持 - {{问题类型}}', '请详细描述您遇到的技术问题：\n\n1. 问题现象：\n2. 出现时间：\n3. 操作步骤：\n4. 错误信息：\n\n我们将尽快为您解决问题。', 'technical'),
('账单问题', '账单咨询 - {{订单号}}', '关于您的账单问题：\n\n订单号：\n问题描述：\n\n我们将核实相关信息并及时回复。', 'billing'),
('账户问题', '账户问题 - {{用户名}}', '关于您的账户问题：\n\n用户名：\n问题类型：\n详细描述：\n\n我们将协助您解决账户相关问题。', 'account'),
('一般咨询', '咨询 - {{主题}}', '感谢您的咨询，请详细描述您的问题：\n\n\n\n我们将在24小时内回复您。', 'general'),
('投诉建议', '投诉建议 - {{类型}}', '感谢您的反馈：\n\n投诉/建议内容：\n\n期望解决方案：\n\n我们将认真处理您的反馈。', 'complaint');

-- 插入默认自动化规则
INSERT INTO `ticket_automations` (`name`, `description`, `conditions`, `actions`) VALUES
('新工单自动分配', '根据类别自动分配新工单', 
'{"trigger": "ticket_created", "category": ["technical", "billing", "account"]}',
'[{"type": "assign", "rules": {"technical": "tech_support", "billing": "billing_support", "account": "account_manager"}}]'),

('高优先级工单通知', '高优先级工单立即通知管理员',
'{"trigger": "ticket_created", "priority": ["high", "urgent"]}',
'[{"type": "notify", "target": "all_admins", "method": "telegram"}]'),

('长时间未回复自动升级', '超过24小时未回复的工单自动升级',
'{"trigger": "schedule", "condition": "no_response_24h"}',
'[{"type": "escalate"}, {"type": "notify", "target": "managers"}]'),

('解决后发送满意度调查', '工单解决后自动发送满意度调查',
'{"trigger": "ticket_resolved"}',
'[{"type": "send_survey", "delay": "1h"}]');

-- 创建工单知识库表
CREATE TABLE IF NOT EXISTS `ticket_knowledge_base` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '标题',
  `content` text NOT NULL COMMENT '内容',
  `category` varchar(50) NOT NULL COMMENT '分类',
  `tags` json DEFAULT NULL COMMENT '标签',
  `view_count` int DEFAULT 0 COMMENT '查看次数',
  `is_public` boolean DEFAULT true COMMENT '是否公开',
  `created_by` int unsigned DEFAULT NULL COMMENT '创建者',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_is_public` (`is_public`),
  KEY `idx_created_by` (`created_by`),
  FULLTEXT KEY `ft_title_content` (`title`, `content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单知识库表';

-- 插入默认知识库文章
INSERT INTO `ticket_knowledge_base` (`title`, `content`, `category`, `tags`) VALUES
('如何重置密码', '1. 点击登录页面的"忘记密码"\n2. 输入您的邮箱地址\n3. 查收重置邮件\n4. 点击邮件中的重置链接\n5. 设置新密码', 'account', '["密码", "重置", "账户"]'),
('Emby播放问题排查', '1. 检查网络连接\n2. 清除浏览器缓存\n3. 尝试其他浏览器\n4. 检查服务器状态\n5. 联系技术支持', 'technical', '["播放", "故障", "排查"]'),
('套餐升级说明', '1. 登录用户中心\n2. 选择"套餐管理"\n3. 点击"升级套餐"\n4. 选择新套餐\n5. 完成支付', 'billing', '["套餐", "升级", "支付"]'),
('退款政策', '我们提供7天无理由退款服务。退款条件：\n1. 购买后7天内\n2. 未违反使用条款\n3. 提供有效退款理由\n\n退款流程：提交工单 → 审核 → 处理退款', 'billing', '["退款", "政策", "条款"]');

-- 创建工单SLA配置表
CREATE TABLE IF NOT EXISTS `ticket_sla_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `priority` enum('low','normal','high','urgent') NOT NULL COMMENT '优先级',
  `category` enum('technical','billing','account','general','complaint') NOT NULL COMMENT '类别',
  `first_response_hours` int NOT NULL COMMENT '首次响应时间(小时)',
  `resolution_hours` int NOT NULL COMMENT '解决时间(小时)',
  `escalation_hours` int NOT NULL COMMENT '升级时间(小时)',
  `is_active` boolean DEFAULT true COMMENT '是否启用',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_priority_category` (`priority`, `category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单SLA配置表';

-- 插入默认SLA配置
INSERT INTO `ticket_sla_configs` (`priority`, `category`, `first_response_hours`, `resolution_hours`, `escalation_hours`) VALUES
('urgent', 'technical', 1, 4, 2),
('urgent', 'billing', 1, 4, 2),
('urgent', 'account', 1, 4, 2),
('urgent', 'general', 2, 8, 4),
('urgent', 'complaint', 1, 4, 2),
('high', 'technical', 2, 8, 4),
('high', 'billing', 2, 8, 4),
('high', 'account', 2, 8, 4),
('high', 'general', 4, 16, 8),
('high', 'complaint', 2, 8, 4),
('normal', 'technical', 4, 24, 12),
('normal', 'billing', 4, 24, 12),
('normal', 'account', 4, 24, 12),
('normal', 'general', 8, 48, 24),
('normal', 'complaint', 4, 24, 12),
('low', 'technical', 8, 72, 48),
('low', 'billing', 8, 72, 48),
('low', 'account', 8, 72, 48),
('low', 'general', 24, 168, 72),
('low', 'complaint', 8, 72, 48);
