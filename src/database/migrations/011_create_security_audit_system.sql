-- 安全与审计系统相关表

-- 角色表
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    permissions JSON NOT NULL,
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_is_active (is_active)
);

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS user_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    role_id INT NOT NULL,
    assigned_by INT UNSIGNED,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_user_role (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id)
);

-- 权限表
CREATE TABLE IF NOT EXISTS permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    conditions JSON,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_resource (resource),
    INDEX idx_action (action)
);

-- TOTP密钥表
CREATE TABLE IF NOT EXISTS user_totp (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL UNIQUE,
    secret_key VARCHAR(255) NOT NULL,
    backup_codes JSON,
    is_enabled BOOLEAN DEFAULT FALSE,
    last_used_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- 操作审计日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(100),
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_id VARCHAR(100),
    session_id VARCHAR(100),
    result ENUM('success', 'failure', 'error') NOT NULL,
    error_message TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_resource_type (resource_type),
    INDEX idx_resource_id (resource_id),
    INDEX idx_result (result),
    INDEX idx_created_at (created_at)
);

-- 登录日志表
CREATE TABLE IF NOT EXISTS login_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED,
    username VARCHAR(255),
    login_type ENUM('password', 'totp', 'api_key', 'oauth') NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    location JSON,
    device_info JSON,
    result ENUM('success', 'failure') NOT NULL,
    failure_reason VARCHAR(255),
    session_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_username (username),
    INDEX idx_ip_address (ip_address),
    INDEX idx_result (result),
    INDEX idx_created_at (created_at)
);

-- 安全事件表
CREATE TABLE IF NOT EXISTS security_events (
    id INT PRIMARY KEY AUTO_INCREMENT,
    event_type ENUM('suspicious_login', 'brute_force', 'privilege_escalation', 'data_breach', 'unauthorized_access') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    user_id INT UNSIGNED,
    ip_address VARCHAR(45),
    description TEXT NOT NULL,
    details JSON,
    status ENUM('open', 'investigating', 'resolved', 'false_positive') DEFAULT 'open',
    assigned_to INT UNSIGNED,
    resolved_at TIMESTAMP NULL,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_event_type (event_type),
    INDEX idx_severity (severity),
    INDEX idx_user_id (user_id),
    INDEX idx_ip_address (ip_address),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- API密钥表
CREATE TABLE IF NOT EXISTS api_keys (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) NOT NULL UNIQUE,
    key_prefix VARCHAR(20) NOT NULL,
    permissions JSON,
    rate_limit INT DEFAULT 1000,
    allowed_ips JSON,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_key_hash (key_hash),
    INDEX idx_key_prefix (key_prefix),
    INDEX idx_is_active (is_active)
);

-- 会话管理表
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    session_id VARCHAR(255) NOT NULL UNIQUE,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    device_fingerprint VARCHAR(255),
    location JSON,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_is_active (is_active),
    INDEX idx_expires_at (expires_at)
);

-- 安全配置表
CREATE TABLE IF NOT EXISTS security_configs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value JSON NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    updated_by INT UNSIGNED,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_config_key (config_key),
    INDEX idx_is_active (is_active)
);

-- 插入默认角色
INSERT INTO roles (name, display_name, description, permissions, is_system) VALUES
('super_admin', '超级管理员', '拥有所有权限的超级管理员', 
'["*"]', TRUE),

('admin', '管理员', '系统管理员，拥有大部分管理权限', 
'["users.*", "emby.*", "orders.*", "payments.*", "agents.*", "reports.*", "monitoring.*"]', TRUE),

('operator', '运营人员', '负责日常运营的工作人员', 
'["users.read", "users.update", "emby.read", "emby.update", "orders.read", "orders.update", "tickets.*"]', TRUE),

('agent', '代理商', '代理商角色，可以查看自己的数据', 
'["agents.read_own", "commissions.read_own", "users.read_own"]', TRUE),

('user', '普通用户', '普通用户角色', 
'["profile.read", "profile.update", "orders.read_own", "tickets.create"]', TRUE);

-- 插入默认权限
INSERT INTO permissions (name, display_name, description, resource, action, is_system) VALUES
('users.create', '创建用户', '创建新用户的权限', 'users', 'create', TRUE),
('users.read', '查看用户', '查看用户信息的权限', 'users', 'read', TRUE),
('users.update', '更新用户', '更新用户信息的权限', 'users', 'update', TRUE),
('users.delete', '删除用户', '删除用户的权限', 'users', 'delete', TRUE),
('users.read_own', '查看自己', '查看自己信息的权限', 'users', 'read_own', TRUE),

('emby.create', '创建Emby账户', '创建Emby账户的权限', 'emby', 'create', TRUE),
('emby.read', '查看Emby账户', '查看Emby账户的权限', 'emby', 'read', TRUE),
('emby.update', '更新Emby账户', '更新Emby账户的权限', 'emby', 'update', TRUE),
('emby.delete', '删除Emby账户', '删除Emby账户的权限', 'emby', 'delete', TRUE),

('orders.create', '创建订单', '创建订单的权限', 'orders', 'create', TRUE),
('orders.read', '查看订单', '查看订单的权限', 'orders', 'read', TRUE),
('orders.update', '更新订单', '更新订单的权限', 'orders', 'update', TRUE),
('orders.read_own', '查看自己订单', '查看自己订单的权限', 'orders', 'read_own', TRUE),

('payments.read', '查看支付', '查看支付记录的权限', 'payments', 'read', TRUE),
('payments.update', '更新支付', '更新支付状态的权限', 'payments', 'update', TRUE),

('agents.read', '查看代理', '查看代理信息的权限', 'agents', 'read', TRUE),
('agents.update', '更新代理', '更新代理信息的权限', 'agents', 'update', TRUE),
('agents.read_own', '查看自己代理', '查看自己代理信息的权限', 'agents', 'read_own', TRUE),

('reports.read', '查看报表', '查看报表的权限', 'reports', 'read', TRUE),
('reports.create', '创建报表', '创建报表的权限', 'reports', 'create', TRUE),

('monitoring.read', '查看监控', '查看系统监控的权限', 'monitoring', 'read', TRUE),

('tickets.create', '创建工单', '创建工单的权限', 'tickets', 'create', TRUE),
('tickets.read', '查看工单', '查看工单的权限', 'tickets', 'read', TRUE),
('tickets.update', '更新工单', '更新工单的权限', 'tickets', 'update', TRUE);

-- 插入默认安全配置
INSERT INTO security_configs (config_key, config_value, description) VALUES
('password_policy', '{
  "min_length": 8,
  "require_uppercase": true,
  "require_lowercase": true,
  "require_numbers": true,
  "require_symbols": false,
  "max_age_days": 90,
  "history_count": 5
}', '密码策略配置'),

('login_security', '{
  "max_failed_attempts": 5,
  "lockout_duration_minutes": 30,
  "require_totp": false,
  "session_timeout_minutes": 480,
  "concurrent_sessions": 3
}', '登录安全配置'),

('api_security', '{
  "rate_limit_per_minute": 100,
  "require_api_key": false,
  "allowed_origins": ["*"],
  "max_request_size_mb": 10
}', 'API安全配置'),

('audit_settings', '{
  "log_all_actions": true,
  "log_read_actions": false,
  "retention_days": 365,
  "sensitive_fields": ["password", "secret", "token"]
}', '审计日志配置');

-- 为默认管理员用户分配超级管理员角色
INSERT INTO user_roles (user_id, role_id, assigned_by) 
SELECT 1, r.id, 1 
FROM roles r 
WHERE r.name = 'super_admin' 
AND EXISTS (SELECT 1 FROM users WHERE id = 1);
