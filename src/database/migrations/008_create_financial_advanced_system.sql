-- 财务管理高级功能数据库迁移
-- 包括优惠码系统、兑换码批量生成、余额调整安全验证等

-- 优惠码表
CREATE TABLE IF NOT EXISTS discount_codes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '优惠码',
    name VARCHAR(100) NOT NULL COMMENT '优惠码名称',
    description TEXT COMMENT '描述',
    type ENUM('percentage', 'fixed_amount', 'free_trial') NOT NULL DEFAULT 'percentage' COMMENT '类型：百分比、固定金额、免费试用',
    value DECIMAL(10,2) NOT NULL COMMENT '优惠值',
    min_amount DECIMAL(10,2) DEFAULT 0 COMMENT '最小消费金额',
    max_discount DECIMAL(10,2) DEFAULT NULL COMMENT '最大优惠金额',
    usage_limit INT DEFAULT NULL COMMENT '使用次数限制',
    used_count INT DEFAULT 0 COMMENT '已使用次数',
    user_limit INT DEFAULT 1 COMMENT '每用户使用次数限制',
    start_date DATETIME NOT NULL COMMENT '开始时间',
    end_date DATETIME NOT NULL COMMENT '结束时间',
    applicable_plans JSON COMMENT '适用套餐ID列表',
    applicable_user_levels JSON COMMENT '适用用户等级',
    status ENUM('active', 'inactive', 'expired') NOT NULL DEFAULT 'active' COMMENT '状态',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠码表';

-- 优惠码使用记录表
CREATE TABLE IF NOT EXISTS discount_code_usage (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    discount_code_id INT UNSIGNED NOT NULL COMMENT '优惠码ID',
    user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
    order_id INT UNSIGNED DEFAULT NULL COMMENT '订单ID',
    original_amount DECIMAL(10,2) NOT NULL COMMENT '原始金额',
    discount_amount DECIMAL(10,2) NOT NULL COMMENT '优惠金额',
    final_amount DECIMAL(10,2) NOT NULL COMMENT '最终金额',
    used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '使用时间',
    INDEX idx_discount_code (discount_code_id),
    INDEX idx_user (user_id),
    INDEX idx_order (order_id),
    INDEX idx_used_at (used_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠码使用记录表';

-- 兑换码表
CREATE TABLE IF NOT EXISTS redemption_codes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT '兑换码',
    batch_id VARCHAR(50) NOT NULL COMMENT '批次ID',
    type ENUM('balance', 'plan', 'days', 'custom') NOT NULL DEFAULT 'balance' COMMENT '类型：余额、套餐、天数、自定义',
    value DECIMAL(10,2) DEFAULT NULL COMMENT '兑换值（余额金额或天数）',
    plan_id INT UNSIGNED DEFAULT NULL COMMENT '套餐ID（当type为plan时）',
    custom_config JSON COMMENT '自定义配置',
    status ENUM('unused', 'used', 'expired', 'disabled') NOT NULL DEFAULT 'unused' COMMENT '状态',
    used_by INT UNSIGNED DEFAULT NULL COMMENT '使用者ID',
    used_at TIMESTAMP NULL COMMENT '使用时间',
    expires_at TIMESTAMP NULL COMMENT '过期时间',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_batch (batch_id),
    INDEX idx_status (status),
    INDEX idx_used_by (used_by),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='兑换码表';

-- 兑换码批次表
CREATE TABLE IF NOT EXISTS redemption_code_batches (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    batch_id VARCHAR(50) NOT NULL UNIQUE COMMENT '批次ID',
    name VARCHAR(100) NOT NULL COMMENT '批次名称',
    description TEXT COMMENT '描述',
    type ENUM('balance', 'plan', 'days', 'custom') NOT NULL DEFAULT 'balance' COMMENT '类型',
    value DECIMAL(10,2) DEFAULT NULL COMMENT '兑换值',
    plan_id INT UNSIGNED DEFAULT NULL COMMENT '套餐ID',
    custom_config JSON COMMENT '自定义配置',
    total_count INT NOT NULL COMMENT '总数量',
    used_count INT DEFAULT 0 COMMENT '已使用数量',
    expires_at TIMESTAMP NULL COMMENT '过期时间',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_batch_id (batch_id),
    INDEX idx_type (type),
    INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='兑换码批次表';

-- 余额调整记录表
CREATE TABLE IF NOT EXISTS balance_adjustments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
    type ENUM('increase', 'decrease') NOT NULL COMMENT '调整类型：增加、减少',
    amount DECIMAL(10,2) NOT NULL COMMENT '调整金额',
    before_balance DECIMAL(10,2) NOT NULL COMMENT '调整前余额',
    after_balance DECIMAL(10,2) NOT NULL COMMENT '调整后余额',
    reason ENUM('admin_adjustment', 'refund', 'compensation', 'penalty', 'system_correction', 'other') NOT NULL COMMENT '调整原因',
    description TEXT COMMENT '调整说明',
    reference_type ENUM('order', 'ticket', 'manual', 'system') DEFAULT NULL COMMENT '关联类型',
    reference_id INT UNSIGNED DEFAULT NULL COMMENT '关联ID',
    operator_id INT UNSIGNED NOT NULL COMMENT '操作员ID',
    approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' COMMENT '审批状态',
    approved_by INT UNSIGNED DEFAULT NULL COMMENT '审批人ID',
    approved_at TIMESTAMP NULL COMMENT '审批时间',
    approval_note TEXT COMMENT '审批备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_type (type),
    INDEX idx_operator (operator_id),
    INDEX idx_approval_status (approval_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='余额调整记录表';

-- 财务审计日志表
CREATE TABLE IF NOT EXISTS financial_audit_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    operation_type ENUM('balance_adjustment', 'discount_code_create', 'discount_code_use', 'redemption_code_create', 'redemption_code_use', 'refund', 'payment') NOT NULL COMMENT '操作类型',
    entity_type VARCHAR(50) NOT NULL COMMENT '实体类型',
    entity_id INT UNSIGNED NOT NULL COMMENT '实体ID',
    user_id INT UNSIGNED DEFAULT NULL COMMENT '相关用户ID',
    operator_id INT UNSIGNED NOT NULL COMMENT '操作员ID',
    before_data JSON COMMENT '操作前数据',
    after_data JSON COMMENT '操作后数据',
    changes JSON COMMENT '变更内容',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_operation_type (operation_type),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_user (user_id),
    INDEX idx_operator (operator_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务审计日志表';

-- 财务配置表
CREATE TABLE IF NOT EXISTS financial_configs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE COMMENT '配置键',
    config_value JSON NOT NULL COMMENT '配置值',
    description TEXT COMMENT '配置描述',
    category ENUM('discount', 'redemption', 'adjustment', 'security', 'notification') NOT NULL COMMENT '配置分类',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    updated_by INT UNSIGNED DEFAULT NULL COMMENT '更新者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务配置表';

-- 插入默认财务配置
INSERT INTO financial_configs (config_key, config_value, description, category, created_by) VALUES
('discount_code_length', '{"min": 6, "max": 20}', '优惠码长度限制', 'discount', 1),
('discount_code_format', '{"allow_letters": true, "allow_numbers": true, "allow_special": false}', '优惠码格式规则', 'discount', 1),
('redemption_code_length', '{"min": 8, "max": 16}', '兑换码长度限制', 'redemption', 1),
('redemption_code_format', '{"prefix": "RC", "allow_letters": true, "allow_numbers": true}', '兑换码格式规则', 'redemption', 1),
('balance_adjustment_limits', '{"max_amount": 10000, "require_approval_above": 1000}', '余额调整限制', 'adjustment', 1),
('security_settings', '{"require_2fa_for_large_adjustments": true, "log_all_operations": true}', '安全设置', 'security', 1),
('notification_settings', '{"notify_on_discount_use": true, "notify_on_large_adjustment": true}', '通知设置', 'notification', 1);

-- 插入示例优惠码
INSERT INTO discount_codes (code, name, description, type, value, min_amount, max_discount, usage_limit, start_date, end_date, created_by) VALUES
('WELCOME10', '新用户欢迎优惠', '新用户首次购买享受10%优惠', 'percentage', 10.00, 50.00, 100.00, 1000, '2024-01-01 00:00:00', '2024-12-31 23:59:59', 1),
('SAVE50', '满减优惠券', '满200减50', 'fixed_amount', 50.00, 200.00, NULL, 500, '2024-01-01 00:00:00', '2024-12-31 23:59:59', 1),
('VIP20', 'VIP专享优惠', 'VIP用户专享20%优惠', 'percentage', 20.00, 100.00, 200.00, NULL, '2024-01-01 00:00:00', '2024-12-31 23:59:59', 1);

-- 插入示例兑换码批次
INSERT INTO redemption_code_batches (batch_id, name, description, type, value, total_count, expires_at, created_by) VALUES
('BATCH001', '新年福利兑换码', '新年活动赠送余额兑换码', 'balance', 100.00, 1000, '2024-12-31 23:59:59', 1),
('BATCH002', '会员体验兑换码', '7天会员体验兑换码', 'days', 7.00, 500, '2024-12-31 23:59:59', 1);
