-- 客服配置表
CREATE TABLE IF NOT EXISTS `customer_services` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT '客服名称',
  `type` ENUM('telegram', 'wechat', 'qq', 'email', 'phone', 'custom_link', 'live_chat') NOT NULL COMMENT '客服类型',
  `icon` VARCHAR(255) DEFAULT NULL COMMENT '图标',
  `label` VARCHAR(100) NOT NULL COMMENT '显示标签',
  `value` TEXT NOT NULL COMMENT '客服值（链接、账号等）',
  `description` TEXT DEFAULT NULL COMMENT '描述',
  `is_enabled` BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  `display_order` INT DEFAULT 0 COMMENT '显示顺序',
  `config_data` JSON DEFAULT NULL COMMENT '额外配置数据',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_type` (`type`),
  INDEX `idx_enabled` (`is_enabled`),
  INDEX `idx_order` (`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服配置表';

-- 客服消息表
CREATE TABLE IF NOT EXISTS `customer_service_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(100) NOT NULL COMMENT '会话ID',
  `name` VARCHAR(100) NOT NULL COMMENT '用户姓名',
  `contact` VARCHAR(255) NOT NULL COMMENT '联系方式',
  `message` TEXT NOT NULL COMMENT '消息内容',
  `status` ENUM('pending', 'sent', 'completed', 'failed') DEFAULT 'pending' COMMENT '状态',
  `sent_at` TIMESTAMP NULL DEFAULT NULL COMMENT '发送时间',
  `completed_at` TIMESTAMP NULL DEFAULT NULL COMMENT '完成时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_session` (`session_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服消息表';

-- 插入默认Telegram客服配置
INSERT INTO `customer_services` (`name`, `type`, `icon`, `label`, `value`, `description`, `is_enabled`, `display_order`) 
VALUES 
('Telegram客服', 'telegram', '📱', '在线客服', 'https://t.me/your_bot', '点击联系Telegram客服', TRUE, 1)
ON DUPLICATE KEY UPDATE `updated_at` = CURRENT_TIMESTAMP;

