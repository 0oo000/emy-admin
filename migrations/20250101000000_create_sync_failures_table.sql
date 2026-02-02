-- 创建同步失败记录表
CREATE TABLE IF NOT EXISTS `sync_failures` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `cluster_id` INT UNSIGNED NOT NULL COMMENT '集群ID',
  `operation_type` ENUM('create_user', 'update_user', 'delete_user', 'update_policy', 'reset_password') NOT NULL COMMENT '操作类型',
  `emby_account_id` INT UNSIGNED NULL COMMENT 'Emby账户ID',
  `user_data` JSON NOT NULL COMMENT '用户数据（JSON格式）',
  `error_message` TEXT NULL COMMENT '错误信息',
  `retry_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '重试次数',
  `status` ENUM('pending', 'retrying', 'failed', 'completed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `last_retry_at` TIMESTAMP NULL COMMENT '最后重试时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_cluster_id` (`cluster_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_operation_type` (`operation_type`),
  INDEX `idx_emby_account_id` (`emby_account_id`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`cluster_id`) REFERENCES `emby_clusters`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`emby_account_id`) REFERENCES `emby_accounts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='集群同步失败记录表';

