-- 报表与分析系统相关表

-- 报表定义表
CREATE TABLE IF NOT EXISTS report_definitions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    report_type ENUM('financial', 'user', 'server', 'agent', 'system') NOT NULL,
    category VARCHAR(100),
    query_template TEXT NOT NULL,
    parameters JSON,
    chart_config JSON,
    is_public BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_report_type (report_type),
    INDEX idx_category (category),
    INDEX idx_is_active (is_active)
);

-- 报表实例表
CREATE TABLE IF NOT EXISTS report_instances (
    id INT PRIMARY KEY AUTO_INCREMENT,
    definition_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    parameters JSON,
    status ENUM('pending', 'generating', 'completed', 'failed') DEFAULT 'pending',
    file_path VARCHAR(500),
    file_size INT,
    file_format ENUM('pdf', 'excel', 'csv', 'json') DEFAULT 'pdf',
    generated_by INT UNSIGNED,
    generated_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    download_count INT DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (definition_id) REFERENCES report_definitions(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_definition_id (definition_id),
    INDEX idx_status (status),
    INDEX idx_generated_by (generated_by),
    INDEX idx_created_at (created_at)
);

-- 报表数据缓存表
CREATE TABLE IF NOT EXISTS report_data_cache (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cache_key VARCHAR(255) NOT NULL UNIQUE,
    report_type VARCHAR(100) NOT NULL,
    parameters JSON,
    data JSON NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cache_key (cache_key),
    INDEX idx_report_type (report_type),
    INDEX idx_expires_at (expires_at)
);

-- 仪表板配置表
CREATE TABLE IF NOT EXISTS dashboards (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    layout JSON NOT NULL,
    widgets JSON NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_created_by (created_by),
    INDEX idx_is_default (is_default)
);

-- 仪表板小部件表
CREATE TABLE IF NOT EXISTS dashboard_widgets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dashboard_id INT NOT NULL,
    widget_type ENUM('chart', 'table', 'metric', 'text') NOT NULL,
    title VARCHAR(255) NOT NULL,
    position JSON NOT NULL,
    size JSON NOT NULL,
    config JSON NOT NULL,
    data_source VARCHAR(255),
    refresh_interval INT DEFAULT 300,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (dashboard_id) REFERENCES dashboards(id) ON DELETE CASCADE,
    INDEX idx_dashboard_id (dashboard_id),
    INDEX idx_widget_type (widget_type)
);

-- 数据分析任务表
CREATE TABLE IF NOT EXISTS analysis_jobs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_name VARCHAR(255) NOT NULL,
    job_type ENUM('user_behavior', 'revenue_analysis', 'server_performance', 'agent_performance') NOT NULL,
    parameters JSON,
    status ENUM('pending', 'running', 'completed', 'failed') DEFAULT 'pending',
    progress INT DEFAULT 0,
    results JSON,
    insights JSON,
    started_by INT UNSIGNED,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (started_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_job_type (job_type),
    INDEX idx_status (status),
    INDEX idx_started_by (started_by)
);

-- 统计数据快照表
CREATE TABLE IF NOT EXISTS statistics_snapshots (
    id INT PRIMARY KEY AUTO_INCREMENT,
    snapshot_date DATE NOT NULL,
    snapshot_type ENUM('daily', 'weekly', 'monthly') NOT NULL,
    data JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_snapshot (snapshot_date, snapshot_type),
    INDEX idx_snapshot_date (snapshot_date),
    INDEX idx_snapshot_type (snapshot_type)
);

-- 插入默认报表定义
INSERT INTO report_definitions (name, description, report_type, category, query_template, parameters, chart_config, is_public) VALUES
('用户增长报表', '显示用户注册和活跃度趋势', 'user', 'growth', 
'SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE created_at >= ? AND created_at <= ? GROUP BY DATE(created_at) ORDER BY date',
'{"start_date": {"type": "date", "required": true}, "end_date": {"type": "date", "required": true}}',
'{"type": "line", "xAxis": "date", "yAxis": "count", "title": "用户增长趋势"}',
TRUE),

('收入统计报表', '显示收入趋势和来源分析', 'financial', 'revenue', 
'SELECT DATE(created_at) as date, SUM(amount) as revenue FROM payments WHERE status = "completed" AND created_at >= ? AND created_at <= ? GROUP BY DATE(created_at) ORDER BY date',
'{"start_date": {"type": "date", "required": true}, "end_date": {"type": "date", "required": true}}',
'{"type": "bar", "xAxis": "date", "yAxis": "revenue", "title": "收入趋势"}',
TRUE),

('服务器性能报表', '显示Emby服务器性能指标', 'server', 'performance', 
'SELECT server_name, AVG(cpu_usage) as avg_cpu, AVG(memory_usage) as avg_memory, AVG(response_time) as avg_response FROM emby_clusters WHERE created_at >= ? AND created_at <= ? GROUP BY server_name',
'{"start_date": {"type": "date", "required": true}, "end_date": {"type": "date", "required": true}}',
'{"type": "radar", "title": "服务器性能对比"}',
TRUE),

('代理佣金报表', '显示代理佣金统计和排行', 'agent', 'commission', 
'SELECT u.username, SUM(ac.commission_amount) as total_commission, COUNT(ac.id) as commission_count FROM agent_commissions ac JOIN users u ON ac.agent_id = u.id WHERE ac.created_at >= ? AND ac.created_at <= ? GROUP BY ac.agent_id ORDER BY total_commission DESC',
'{"start_date": {"type": "date", "required": true}, "end_date": {"type": "date", "required": true}}',
'{"type": "bar", "xAxis": "username", "yAxis": "total_commission", "title": "代理佣金排行"}',
TRUE);

-- 插入默认仪表板
INSERT INTO dashboards (name, description, layout, widgets, is_default, is_public) VALUES
('系统概览仪表板', '显示系统整体运行状况', 
'{"rows": 3, "cols": 4, "gap": 10}',
'[
  {"id": "users_total", "type": "metric", "title": "总用户数", "position": {"x": 0, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "revenue_today", "type": "metric", "title": "今日收入", "position": {"x": 1, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "active_servers", "type": "metric", "title": "活跃服务器", "position": {"x": 2, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "pending_tickets", "type": "metric", "title": "待处理工单", "position": {"x": 3, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "user_growth", "type": "chart", "title": "用户增长趋势", "position": {"x": 0, "y": 1}, "size": {"w": 2, "h": 2}},
  {"id": "revenue_trend", "type": "chart", "title": "收入趋势", "position": {"x": 2, "y": 1}, "size": {"w": 2, "h": 2}}
]',
TRUE, TRUE),

('财务分析仪表板', '专注于财务数据分析', 
'{"rows": 3, "cols": 4, "gap": 10}',
'[
  {"id": "total_revenue", "type": "metric", "title": "总收入", "position": {"x": 0, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "monthly_revenue", "type": "metric", "title": "月收入", "position": {"x": 1, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "agent_commission", "type": "metric", "title": "代理佣金", "position": {"x": 2, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "profit_margin", "type": "metric", "title": "利润率", "position": {"x": 3, "y": 0}, "size": {"w": 1, "h": 1}},
  {"id": "revenue_by_plan", "type": "chart", "title": "套餐收入分布", "position": {"x": 0, "y": 1}, "size": {"w": 2, "h": 2}},
  {"id": "payment_methods", "type": "chart", "title": "支付方式分布", "position": {"x": 2, "y": 1}, "size": {"w": 2, "h": 2}}
]',
FALSE, TRUE);

-- 插入统计快照示例数据
INSERT INTO statistics_snapshots (snapshot_date, snapshot_type, data) VALUES
(CURDATE(), 'daily', '{"users": {"total": 1250, "new": 15, "active": 890}, "revenue": {"total": 15600.50, "orders": 45}, "servers": {"total": 3, "active": 3, "load_avg": 0.65}}'),
(DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'daily', '{"users": {"total": 1235, "new": 12, "active": 875}, "revenue": {"total": 14200.30, "orders": 38}, "servers": {"total": 3, "active": 3, "load_avg": 0.58}}'),
(DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'daily', '{"users": {"total": 1223, "new": 18, "active": 901}, "revenue": {"total": 16800.75, "orders": 52}, "servers": {"total": 3, "active": 2, "load_avg": 0.72}}');
