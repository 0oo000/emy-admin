-- 客服配置表
CREATE TABLE IF NOT EXISTS `customer_service_config` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '配置名称',
  `type` ENUM('telegram', 'wechat', 'qq', 'email', 'phone', 'custom_link', 'live_chat') NOT NULL COMMENT '客服类型',
  `icon` VARCHAR(50) DEFAULT NULL COMMENT '图标（emoji或图标类名）',
  `label` VARCHAR(100) NOT NULL COMMENT '显示标签',
  `value` TEXT NOT NULL COMMENT '客服值（链接、账号、电话等）',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '描述信息',
  `is_enabled` BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  `display_order` INT DEFAULT 0 COMMENT '显示顺序',
  `config_data` JSON DEFAULT NULL COMMENT '额外配置数据',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_type` (`type`),
  INDEX `idx_enabled` (`is_enabled`),
  INDEX `idx_order` (`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服配置表';

-- 插入默认客服配置
INSERT INTO `customer_service_config` (`name`, `type`, `icon`, `label`, `value`, `description`, `is_enabled`, `display_order`, `config_data`) VALUES
('Telegram客服', 'telegram', '📱', 'Telegram', 'https://t.me/your_support_bot', '点击联系Telegram客服', TRUE, 1, JSON_OBJECT('username', '@your_support_bot')),
('微信客服', 'wechat', '💬', '微信', 'your_wechat_id', '扫码添加微信客服', TRUE, 2, JSON_OBJECT('qr_code', 'https://example.com/wechat-qr.png')),
('QQ客服', 'qq', '🐧', 'QQ', '123456789', '点击联系QQ客服', TRUE, 3, JSON_OBJECT('qq_number', '123456789')),
('邮箱客服', 'email', '📧', '邮箱', 'support@emby.com', '发送邮件给我们', TRUE, 4, NULL),
('电话客服', 'phone', '📞', '电话', '400-123-4567', '工作时间：9:00-18:00', TRUE, 5, JSON_OBJECT('work_hours', '9:00-18:00')),
('在线工单', 'custom_link', '🎫', '提交工单', '/tickets/create', '创建工单，我们会尽快回复', TRUE, 6, JSON_OBJECT('is_internal', true));

-- 客服在线状态表
CREATE TABLE IF NOT EXISTS `customer_service_status` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `service_id` INT NOT NULL COMMENT '客服配置ID',
  `is_online` BOOLEAN DEFAULT FALSE COMMENT '是否在线',
  `status_message` VARCHAR(255) DEFAULT NULL COMMENT '状态消息',
  `last_online_at` TIMESTAMP NULL DEFAULT NULL COMMENT '最后在线时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`service_id`) REFERENCES `customer_service_config`(`id`) ON DELETE CASCADE,
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_online` (`is_online`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服在线状态表';

