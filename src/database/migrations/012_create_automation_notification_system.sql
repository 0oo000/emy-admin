-- 自动化与通知系统相关表

-- 定时任务表
CREATE TABLE IF NOT EXISTS scheduled_jobs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    job_type ENUM('cron', 'interval', 'once') NOT NULL,
    schedule_expression VARCHAR(255) NOT NULL,
    handler_class VARCHAR(255) NOT NULL,
    handler_method VARCHAR(255) NOT NULL,
    parameters JSON,
    is_active BOOLEAN DEFAULT TRUE,
    last_run_at TIMESTAMP NULL,
    next_run_at TIMESTAMP NULL,
    run_count INT DEFAULT 0,
    success_count INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    last_error TEXT,
    timeout_seconds INT DEFAULT 300,
    max_retries INT DEFAULT 3,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_job_type (job_type),
    INDEX idx_is_active (is_active),
    INDEX idx_next_run_at (next_run_at)
);

-- 任务执行历史表
CREATE TABLE IF NOT EXISTS job_executions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_id INT NOT NULL,
    execution_id VARCHAR(100) NOT NULL UNIQUE,
    status ENUM('running', 'completed', 'failed', 'timeout') NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    duration_ms INT,
    output TEXT,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    server_instance VARCHAR(255),
    FOREIGN KEY (job_id) REFERENCES scheduled_jobs(id) ON DELETE CASCADE,
    INDEX idx_job_id (job_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at)
);

-- 通知模板表
CREATE TABLE IF NOT EXISTS notification_templates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    template_type ENUM('email', 'sms', 'webhook', 'telegram', 'system') NOT NULL,
    subject_template VARCHAR(500),
    content_template TEXT NOT NULL,
    variables JSON,
    is_html BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_template_type (template_type),
    INDEX idx_is_active (is_active)
);

-- 通知规则表
CREATE TABLE IF NOT EXISTS notification_rules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(100) NOT NULL,
    conditions JSON,
    template_id INT NOT NULL,
    recipients JSON NOT NULL,
    delivery_methods JSON NOT NULL,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    is_active BOOLEAN DEFAULT TRUE,
    cooldown_minutes INT DEFAULT 0,
    max_per_hour INT DEFAULT 0,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES notification_templates(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_event_type (event_type),
    INDEX idx_is_active (is_active),
    INDEX idx_priority (priority)
);

-- 通知队列表
CREATE TABLE IF NOT EXISTS notification_queue (
    id INT PRIMARY KEY AUTO_INCREMENT,
    rule_id INT,
    template_id INT NOT NULL,
    recipient_type ENUM('user', 'email', 'phone', 'webhook', 'telegram') NOT NULL,
    recipient_address VARCHAR(500) NOT NULL,
    delivery_method ENUM('email', 'sms', 'webhook', 'telegram', 'system') NOT NULL,
    subject VARCHAR(500),
    content TEXT NOT NULL,
    variables JSON,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    status ENUM('pending', 'processing', 'sent', 'failed', 'cancelled') DEFAULT 'pending',
    scheduled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP NULL,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    max_retries INT DEFAULT 3,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (rule_id) REFERENCES notification_rules(id) ON DELETE SET NULL,
    FOREIGN KEY (template_id) REFERENCES notification_templates(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_scheduled_at (scheduled_at),
    INDEX idx_delivery_method (delivery_method)
);

-- 邮件配置表
CREATE TABLE IF NOT EXISTS email_configs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    smtp_host VARCHAR(255) NOT NULL,
    smtp_port INT NOT NULL,
    smtp_secure BOOLEAN DEFAULT TRUE,
    smtp_user VARCHAR(255) NOT NULL,
    smtp_password VARCHAR(500) NOT NULL,
    from_email VARCHAR(255) NOT NULL,
    from_name VARCHAR(255),
    is_default BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    daily_limit INT DEFAULT 1000,
    hourly_limit INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_is_default (is_default),
    INDEX idx_is_active (is_active)
);

-- 短信配置表
CREATE TABLE IF NOT EXISTS sms_configs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    provider ENUM('aliyun', 'tencent', 'twilio', 'custom') NOT NULL,
    api_key VARCHAR(500) NOT NULL,
    api_secret VARCHAR(500),
    endpoint_url VARCHAR(500),
    sign_name VARCHAR(100),
    template_code VARCHAR(100),
    is_default BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    daily_limit INT DEFAULT 500,
    hourly_limit INT DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_provider (provider),
    INDEX idx_is_default (is_default),
    INDEX idx_is_active (is_active)
);

-- Webhook配置表
CREATE TABLE IF NOT EXISTS webhook_configs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    method ENUM('GET', 'POST', 'PUT', 'PATCH') DEFAULT 'POST',
    headers JSON,
    auth_type ENUM('none', 'basic', 'bearer', 'api_key') DEFAULT 'none',
    auth_credentials JSON,
    timeout_seconds INT DEFAULT 30,
    retry_attempts INT DEFAULT 3,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_is_active (is_active)
);

-- 通知统计表
CREATE TABLE IF NOT EXISTS notification_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    delivery_method ENUM('email', 'sms', 'webhook', 'telegram', 'system') NOT NULL,
    total_sent INT DEFAULT 0,
    total_failed INT DEFAULT 0,
    total_pending INT DEFAULT 0,
    avg_delivery_time_ms INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_stat (stat_date, delivery_method),
    INDEX idx_stat_date (stat_date),
    INDEX idx_delivery_method (delivery_method)
);

-- 自动化工作流表
CREATE TABLE IF NOT EXISTS automation_workflows (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    trigger_type ENUM('event', 'schedule', 'manual') NOT NULL,
    trigger_config JSON NOT NULL,
    workflow_definition JSON NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_executed_at TIMESTAMP NULL,
    execution_count INT DEFAULT 0,
    success_count INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_trigger_type (trigger_type),
    INDEX idx_is_active (is_active)
);

-- 工作流执行历史表
CREATE TABLE IF NOT EXISTS workflow_executions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    workflow_id INT NOT NULL,
    execution_id VARCHAR(100) NOT NULL UNIQUE,
    trigger_data JSON,
    status ENUM('running', 'completed', 'failed', 'cancelled') NOT NULL,
    current_step VARCHAR(255),
    steps_completed INT DEFAULT 0,
    total_steps INT DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    duration_ms INT,
    output JSON,
    error_message TEXT,
    FOREIGN KEY (workflow_id) REFERENCES automation_workflows(id) ON DELETE CASCADE,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at)
);

-- 插入默认定时任务
INSERT INTO scheduled_jobs (name, description, job_type, schedule_expression, handler_class, handler_method, parameters) VALUES
('清理过期会话', '每小时清理过期的用户会话', 'cron', '0 * * * *', 'SessionCleanupJob', 'execute', '{}'),
('统计数据快照', '每天凌晨生成统计数据快照', 'cron', '0 1 * * *', 'StatisticsSnapshotJob', 'execute', '{}'),
('发送通知队列', '每分钟处理通知队列', 'cron', '* * * * *', 'NotificationQueueJob', 'execute', '{}'),
('清理审计日志', '每天凌晨清理过期的审计日志', 'cron', '0 2 * * *', 'AuditCleanupJob', 'execute', '{}'),
('检查服务器状态', '每5分钟检查Emby服务器状态', 'cron', '*/5 * * * *', 'ServerHealthCheckJob', 'execute', '{}'),
('处理过期订单', '每小时处理过期的待支付订单', 'cron', '0 * * * *', 'ExpiredOrderJob', 'execute', '{}'),
('代理佣金结算', '每天凌晨结算代理佣金', 'cron', '0 3 * * *', 'CommissionSettlementJob', 'execute', '{}'),
('备份数据库', '每天凌晨4点备份数据库', 'cron', '0 4 * * *', 'DatabaseBackupJob', 'execute', '{"retention_days": 30}');

-- 插入默认通知模板
INSERT INTO notification_templates (name, description, template_type, subject_template, content_template, variables, is_html) VALUES
('用户注册欢迎', '用户注册成功的欢迎邮件', 'email', '欢迎加入 {{site_name}}', 
'<h2>欢迎 {{username}}！</h2>
<p>感谢您注册 {{site_name}}，您的账户已经创建成功。</p>
<p>您可以使用以下信息登录：</p>
<ul>
<li>用户名：{{username}}</li>
<li>邮箱：{{email}}</li>
</ul>
<p>如有任何问题，请联系我们的客服。</p>', 
'["username", "email", "site_name"]', TRUE),

('订单支付成功', '订单支付成功通知', 'email', '订单支付成功 - {{order_id}}',
'<h2>支付成功通知</h2>
<p>尊敬的 {{username}}，您的订单已支付成功。</p>
<p>订单详情：</p>
<ul>
<li>订单号：{{order_id}}</li>
<li>套餐：{{plan_name}}</li>
<li>金额：¥{{amount}}</li>
<li>支付时间：{{paid_at}}</li>
</ul>
<p>您的Emby账户将在5分钟内激活。</p>',
'["username", "order_id", "plan_name", "amount", "paid_at"]', TRUE),

('服务器异常告警', '服务器状态异常告警', 'email', '服务器告警 - {{server_name}}',
'<h2>服务器异常告警</h2>
<p>服务器 {{server_name}} 出现异常：</p>
<p>异常详情：{{error_message}}</p>
<p>发生时间：{{occurred_at}}</p>
<p>请及时处理。</p>',
'["server_name", "error_message", "occurred_at"]', TRUE),

('密码重置', '密码重置邮件', 'email', '重置您的密码',
'<h2>密码重置</h2>
<p>您好 {{username}}，</p>
<p>我们收到了您的密码重置请求。请点击下面的链接重置您的密码：</p>
<p><a href="{{reset_url}}">重置密码</a></p>
<p>此链接将在24小时后失效。</p>
<p>如果您没有请求重置密码，请忽略此邮件。</p>',
'["username", "reset_url"]', TRUE),

('工单回复通知', '工单有新回复', 'email', '工单回复 - {{ticket_id}}',
'<h2>工单回复通知</h2>
<p>您好 {{username}}，</p>
<p>您的工单 #{{ticket_id}} 有新的回复：</p>
<blockquote>{{reply_content}}</blockquote>
<p>回复时间：{{replied_at}}</p>
<p>回复人：{{replied_by}}</p>
<p><a href="{{ticket_url}}">查看工单</a></p>',
'["username", "ticket_id", "reply_content", "replied_at", "replied_by", "ticket_url"]', TRUE);

-- 插入默认通知规则
INSERT INTO notification_rules (name, description, event_type, conditions, template_id, recipients, delivery_methods, priority) VALUES
('用户注册通知', '用户注册成功后发送欢迎邮件', 'user.registered', '{}', 1, '["user"]', '["email"]', 'normal'),
('订单支付通知', '订单支付成功后通知用户', 'order.paid', '{}', 2, '["user"]', '["email"]', 'high'),
('服务器异常通知', '服务器异常时通知管理员', 'server.error', '{}', 3, '["admin@example.com"]', '["email"]', 'urgent'),
('工单回复通知', '工单有回复时通知用户', 'ticket.replied', '{}', 5, '["user"]', '["email"]', 'normal');

-- 插入默认邮件配置
INSERT INTO email_configs (name, smtp_host, smtp_port, smtp_secure, smtp_user, smtp_password, from_email, from_name, is_default) VALUES
('默认SMTP', 'smtp.example.com', 587, TRUE, 'noreply@example.com', 'your-password', 'noreply@example.com', 'Emby管理系统', TRUE);

-- 插入默认自动化工作流
INSERT INTO automation_workflows (name, description, trigger_type, trigger_config, workflow_definition) VALUES
('新用户欢迎流程', '新用户注册后的自动化欢迎流程', 'event', 
'{"event": "user.registered"}',
'{"steps": [
  {"type": "send_notification", "template": "user_welcome", "delay": 0},
  {"type": "assign_trial", "plan": "basic", "duration": 7, "delay": 300},
  {"type": "send_notification", "template": "trial_activated", "delay": 600}
]}'),

('订单处理流程', '订单支付成功后的处理流程', 'event',
'{"event": "order.paid"}',
'{"steps": [
  {"type": "activate_emby_account", "delay": 0},
  {"type": "send_notification", "template": "order_success", "delay": 60},
  {"type": "calculate_commission", "delay": 120}
]}'),

('服务器监控流程', '服务器异常时的处理流程', 'event',
'{"event": "server.error"}',
'{"steps": [
  {"type": "send_alert", "recipients": ["admin"], "delay": 0},
  {"type": "attempt_restart", "max_attempts": 3, "delay": 300},
  {"type": "escalate_alert", "condition": "restart_failed", "delay": 900}
]}');
