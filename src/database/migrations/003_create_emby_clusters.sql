-- 创建Emby集群表
CREATE TABLE IF NOT EXISTS `emby_clusters` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '集群名称',
  `url` varchar(255) NOT NULL COMMENT 'Emby服务器URL',
  `api_key` varchar(100) NOT NULL COMMENT 'API密钥',
  `status` enum('active','inactive','maintenance') DEFAULT 'active' COMMENT '状态',
  `priority` int DEFAULT 0 COMMENT '优先级',
  `notes` text COMMENT '备注',
  `max_users` int DEFAULT 100 COMMENT '最大用户数',
  `current_users` int DEFAULT 0 COMMENT '当前用户数',
  `cpu_usage` decimal(5,2) DEFAULT 0.00 COMMENT 'CPU使用率',
  `memory_usage` decimal(5,2) DEFAULT 0.00 COMMENT '内存使用率',
  `bandwidth_usage` bigint DEFAULT 0 COMMENT '带宽使用量',
  `active_streams` int DEFAULT 0 COMMENT '活跃流数量',
  `load_balance_strategy` enum('round_robin','least_users','least_load','priority') DEFAULT 'round_robin' COMMENT '负载均衡策略',
  `server_info` json DEFAULT NULL COMMENT '服务器信息',
  `last_health_check` timestamp NULL DEFAULT NULL COMMENT '最后健康检查时间',
  `auto_sync` boolean DEFAULT true COMMENT '自动同步',
  `region` varchar(50) DEFAULT NULL COMMENT '地区',
  `version` varchar(100) DEFAULT NULL COMMENT '版本',
  `is_online` boolean DEFAULT true COMMENT '是否在线',
  `response_time` int DEFAULT 0 COMMENT '响应时间(ms)',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_region` (`region`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Emby集群表';

-- 插入默认的Emby服务器
INSERT INTO `emby_clusters` (`name`, `url`, `api_key`, `status`, `priority`, `notes`, `region`) VALUES
('Emby主服务器', 'http://ceshi.3777359.xyz:8099', 'your-api-key-here', 'active', 100, '主要Emby服务器', 'CN-East'),
('Emby备用服务器', 'http://ceshi.3777359.xyz:8199', 'your-api-key-here', 'active', 90, '备用Emby服务器', 'CN-East');

-- 修改emby_accounts表，添加cluster_id字段
ALTER TABLE `emby_accounts` 
ADD COLUMN `cluster_id` int DEFAULT NULL COMMENT '所属集群ID' AFTER `plan_id`,
ADD COLUMN `emby_user_id` varchar(100) DEFAULT NULL COMMENT 'Emby用户ID' AFTER `display_name`,
ADD COLUMN `emby_config` json DEFAULT NULL COMMENT 'Emby配置' AFTER `notes`,
ADD COLUMN `last_login` datetime DEFAULT NULL COMMENT '最后登录时间' AFTER `emby_config`,
ADD COLUMN `login_count` int DEFAULT 0 COMMENT '登录次数' AFTER `last_login`,
ADD COLUMN `is_enabled` boolean DEFAULT true COMMENT '是否启用' AFTER `login_count`,
ADD KEY `idx_cluster_id` (`cluster_id`),
ADD KEY `idx_emby_user_id` (`emby_user_id`),
ADD KEY `idx_status_cluster` (`status`, `cluster_id`);

-- 为现有的emby_accounts设置默认集群
UPDATE `emby_accounts` SET `cluster_id` = 1 WHERE `cluster_id` IS NULL;
