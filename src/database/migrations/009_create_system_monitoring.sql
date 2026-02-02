-- 系统监控与策略相关表

-- 数据一致性审计表
CREATE TABLE IF NOT EXISTS data_consistency_audits (
    id INT PRIMARY KEY AUTO_INCREMENT,
    audit_type ENUM('user_emby_sync', 'payment_order_sync', 'agent_commission_sync', 'cluster_user_sync') NOT NULL,
    status ENUM('pending', 'running', 'completed', 'failed') DEFAULT 'pending',
    total_records INT DEFAULT 0,
    processed_records INT DEFAULT 0,
    inconsistent_records INT DEFAULT 0,
    details JSON,
    error_message TEXT,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_audit_type (audit_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- 数据不一致记录表
CREATE TABLE IF NOT EXISTS data_inconsistencies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    audit_id INT,
    record_type ENUM('user', 'emby_account', 'order', 'payment', 'agent_commission') NOT NULL,
    record_id VARCHAR(100) NOT NULL,
    inconsistency_type VARCHAR(100) NOT NULL,
    expected_value JSON,
    actual_value JSON,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('pending', 'investigating', 'resolved', 'ignored') DEFAULT 'pending',
    resolution_notes TEXT,
    resolved_by INT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (audit_id) REFERENCES data_consistency_audits(id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_record_type_id (record_type, record_id),
    INDEX idx_severity (severity),
    INDEX idx_status (status)
);

-- 播放违规监控表
CREATE TABLE IF NOT EXISTS playback_violations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    emby_account_id INT,
    violation_type ENUM('concurrent_streams', 'geo_restriction', 'device_limit', 'bandwidth_abuse', 'suspicious_activity') NOT NULL,
    severity ENUM('warning', 'minor', 'major', 'critical') DEFAULT 'warning',
    details JSON NOT NULL,
    emby_server_id INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_info JSON,
    action_taken ENUM('none', 'warning_sent', 'temporary_suspend', 'permanent_suspend', 'account_terminated') DEFAULT 'none',
    auto_resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (emby_account_id) REFERENCES emby_accounts(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_violation_type (violation_type),
    INDEX idx_severity (severity),
    INDEX idx_created_at (created_at)
);

-- 违规处理规则表
CREATE TABLE IF NOT EXISTS violation_rules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    violation_type ENUM('concurrent_streams', 'geo_restriction', 'device_limit', 'bandwidth_abuse', 'suspicious_activity') NOT NULL,
    threshold_value JSON NOT NULL,
    time_window_minutes INT DEFAULT 60,
    action ENUM('warning', 'temporary_suspend', 'permanent_suspend', 'account_termination') NOT NULL,
    auto_execute BOOLEAN DEFAULT FALSE,
    notification_enabled BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_violation_type (violation_type),
    INDEX idx_is_active (is_active)
);

-- Emby用户导入记录表
CREATE TABLE IF NOT EXISTS emby_import_jobs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emby_server_id INT NOT NULL,
    job_type ENUM('full_import', 'incremental_import', 'sync_update') DEFAULT 'incremental_import',
    status ENUM('pending', 'running', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    total_users INT DEFAULT 0,
    processed_users INT DEFAULT 0,
    imported_users INT DEFAULT 0,
    updated_users INT DEFAULT 0,
    skipped_users INT DEFAULT 0,
    failed_users INT DEFAULT 0,
    import_config JSON,
    error_log TEXT,
    started_by INT,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (started_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_emby_server_id (emby_server_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Emby用户导入详情表
CREATE TABLE IF NOT EXISTS emby_import_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_id INT NOT NULL,
    emby_user_id VARCHAR(100) NOT NULL,
    emby_username VARCHAR(100) NOT NULL,
    emby_email VARCHAR(255),
    local_user_id INT,
    action_taken ENUM('imported', 'updated', 'skipped', 'failed') NOT NULL,
    reason TEXT,
    emby_user_data JSON,
    error_message TEXT,
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES emby_import_jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (local_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_job_id (job_id),
    INDEX idx_emby_user_id (emby_user_id),
    INDEX idx_action_taken (action_taken)
);

-- 系统监控指标表
CREATE TABLE IF NOT EXISTS system_metrics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    metric_type ENUM('server_performance', 'database_performance', 'api_performance', 'user_activity', 'emby_server_status') NOT NULL,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4) NOT NULL,
    metric_unit VARCHAR(20),
    tags JSON,
    emby_server_id INT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_metric_type (metric_type),
    INDEX idx_metric_name (metric_name),
    INDEX idx_recorded_at (recorded_at),
    INDEX idx_emby_server_id (emby_server_id)
);

-- 系统告警表
CREATE TABLE IF NOT EXISTS system_alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    alert_type ENUM('performance', 'security', 'data_consistency', 'emby_server', 'user_violation') NOT NULL,
    severity ENUM('info', 'warning', 'error', 'critical') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    source_type VARCHAR(50),
    source_id VARCHAR(100),
    metadata JSON,
    status ENUM('active', 'acknowledged', 'resolved', 'suppressed') DEFAULT 'active',
    acknowledged_by INT,
    acknowledged_at TIMESTAMP NULL,
    resolved_by INT,
    resolved_at TIMESTAMP NULL,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (acknowledged_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_alert_type (alert_type),
    INDEX idx_severity (severity),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- 插入默认违规规则
INSERT INTO violation_rules (violation_type, threshold_value, time_window_minutes, action, auto_execute, notification_enabled) VALUES
('concurrent_streams', '{"max_streams": 3}', 5, 'warning', TRUE, TRUE),
('device_limit', '{"max_devices": 5}', 60, 'temporary_suspend', FALSE, TRUE),
('bandwidth_abuse', '{"max_bandwidth_mbps": 100}', 60, 'warning', TRUE, TRUE),
('suspicious_activity', '{"login_attempts": 10}', 30, 'temporary_suspend', TRUE, TRUE);
