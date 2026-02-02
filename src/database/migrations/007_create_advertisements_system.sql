-- 广告表
CREATE TABLE IF NOT EXISTS advertisements (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL COMMENT '广告标题',
    description TEXT COMMENT '广告描述',
    type ENUM('banner', 'popup', 'sidebar', 'inline', 'video', 'native') NOT NULL DEFAULT 'banner' COMMENT '广告类型',
    status ENUM('draft', 'active', 'paused', 'expired', 'rejected') NOT NULL DEFAULT 'draft' COMMENT '广告状态',
    position ENUM('header', 'footer', 'sidebar_left', 'sidebar_right', 'content_top', 'content_bottom', 'content_middle', 'popup_center', 'floating') NOT NULL COMMENT '广告位置',
    content TEXT COMMENT '广告内容HTML',
    image_url VARCHAR(500) COMMENT '图片URL',
    video_url VARCHAR(500) COMMENT '视频URL',
    target_url VARCHAR(500) COMMENT '目标链接',
    width INT UNSIGNED COMMENT '宽度',
    height INT UNSIGNED COMMENT '高度',
    start_date DATETIME COMMENT '开始时间',
    end_date DATETIME COMMENT '结束时间',
    priority INT NOT NULL DEFAULT 0 COMMENT '优先级',
    weight INT NOT NULL DEFAULT 1 COMMENT '权重',
    target_type ENUM('all_users', 'registered_users', 'vip_users', 'new_users', 'custom') NOT NULL DEFAULT 'all_users' COMMENT '目标用户类型',
    target_user_levels JSON COMMENT '目标用户等级',
    target_pages JSON COMMENT '目标页面',
    max_impressions INT UNSIGNED COMMENT '最大展示次数',
    max_clicks INT UNSIGNED COMMENT '最大点击次数',
    daily_budget DECIMAL(10,2) COMMENT '每日预算',
    current_impressions INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当前展示次数',
    current_clicks INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当前点击次数',
    total_spent DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '总花费',
    is_responsive BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否响应式',
    show_close_button BOOLEAN NOT NULL DEFAULT FALSE COMMENT '显示关闭按钮',
    auto_close_seconds INT UNSIGNED COMMENT '自动关闭秒数',
    custom_css TEXT COMMENT '自定义CSS',
    custom_js TEXT COMMENT '自定义JavaScript',
    tags JSON COMMENT '标签',
    behavioral_targeting JSON COMMENT '行为定位',
    geographic_targeting JSON COMMENT '地理定位',
    time_targeting JSON COMMENT '时间定位',
    auto_optimize BOOLEAN NOT NULL DEFAULT FALSE COMMENT '自动优化',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_status (status),
    INDEX idx_position (position),
    INDEX idx_type (type),
    INDEX idx_target_type (target_type),
    INDEX idx_priority (priority),
    INDEX idx_start_end_date (start_date, end_date),
    INDEX idx_created_by (created_by),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告表';

-- 广告展示记录表
CREATE TABLE IF NOT EXISTS ad_impressions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ad_id INT UNSIGNED NOT NULL COMMENT '广告ID',
    user_id INT UNSIGNED COMMENT '用户ID',
    page_url VARCHAR(500) NOT NULL COMMENT '页面URL',
    referrer VARCHAR(500) COMMENT '来源页面',
    user_agent TEXT COMMENT '用户代理',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    session_id VARCHAR(100) COMMENT '会话ID',
    country VARCHAR(50) COMMENT '国家',
    city VARCHAR(100) COMMENT '城市',
    device_type VARCHAR(20) COMMENT '设备类型',
    browser VARCHAR(50) COMMENT '浏览器',
    os VARCHAR(50) COMMENT '操作系统',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_ad_id (ad_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_page_url (page_url),
    INDEX idx_session_id (session_id),
    FOREIGN KEY (ad_id) REFERENCES advertisements(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告展示记录表';

-- 广告点击记录表
CREATE TABLE IF NOT EXISTS ad_clicks (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ad_id INT UNSIGNED NOT NULL COMMENT '广告ID',
    impression_id BIGINT UNSIGNED COMMENT '展示记录ID',
    user_id INT UNSIGNED COMMENT '用户ID',
    page_url VARCHAR(500) NOT NULL COMMENT '页面URL',
    referrer VARCHAR(500) COMMENT '来源页面',
    user_agent TEXT COMMENT '用户代理',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    session_id VARCHAR(100) COMMENT '会话ID',
    country VARCHAR(50) COMMENT '国家',
    city VARCHAR(100) COMMENT '城市',
    device_type VARCHAR(20) COMMENT '设备类型',
    browser VARCHAR(50) COMMENT '浏览器',
    os VARCHAR(50) COMMENT '操作系统',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_ad_id (ad_id),
    INDEX idx_impression_id (impression_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_session_id (session_id),
    FOREIGN KEY (ad_id) REFERENCES advertisements(id) ON DELETE CASCADE,
    FOREIGN KEY (impression_id) REFERENCES ad_impressions(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告点击记录表';

-- 广告费用记录表
CREATE TABLE IF NOT EXISTS ad_costs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ad_id INT UNSIGNED NOT NULL COMMENT '广告ID',
    cost_type ENUM('impression', 'click', 'conversion', 'daily') NOT NULL COMMENT '费用类型',
    cost DECIMAL(10,4) NOT NULL COMMENT '费用',
    currency VARCHAR(3) NOT NULL DEFAULT 'CNY' COMMENT '货币',
    description VARCHAR(200) COMMENT '费用描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_ad_id (ad_id),
    INDEX idx_cost_type (cost_type),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (ad_id) REFERENCES advertisements(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告费用记录表';

-- 广告位配置表
CREATE TABLE IF NOT EXISTS ad_placements (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    position ENUM('header', 'footer', 'sidebar_left', 'sidebar_right', 'content_top', 'content_bottom', 'content_middle', 'popup_center', 'floating') NOT NULL COMMENT '位置',
    page_pattern VARCHAR(200) NOT NULL COMMENT '页面匹配模式',
    target_type ENUM('all_users', 'registered_users', 'vip_users', 'new_users', 'custom') NOT NULL DEFAULT 'all_users' COMMENT '目标用户类型',
    target_conditions JSON COMMENT '目标条件',
    max_ads INT NOT NULL DEFAULT 1 COMMENT '最大广告数',
    rotation_type ENUM('random', 'weighted', 'sequential') NOT NULL DEFAULT 'weighted' COMMENT '轮播类型',
    refresh_interval INT COMMENT '刷新间隔(秒)',
    is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_position (position),
    INDEX idx_page_pattern (page_pattern),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告位配置表';

-- 广告活动表
CREATE TABLE IF NOT EXISTS ad_campaigns (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '活动名称',
    description TEXT COMMENT '活动描述',
    status ENUM('draft', 'active', 'paused', 'completed') NOT NULL DEFAULT 'draft' COMMENT '活动状态',
    start_date DATETIME NOT NULL COMMENT '开始时间',
    end_date DATETIME COMMENT '结束时间',
    total_budget DECIMAL(10,2) NOT NULL COMMENT '总预算',
    daily_budget DECIMAL(10,2) COMMENT '每日预算',
    spent_budget DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '已花费预算',
    target_impressions INT UNSIGNED COMMENT '目标展示次数',
    target_clicks INT UNSIGNED COMMENT '目标点击次数',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_status (status),
    INDEX idx_start_end_date (start_date, end_date),
    INDEX idx_created_by (created_by),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告活动表';

-- 广告模板表
CREATE TABLE IF NOT EXISTS ad_templates (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '模板名称',
    description TEXT COMMENT '模板描述',
    type ENUM('banner', 'popup', 'sidebar', 'inline', 'video', 'native') NOT NULL COMMENT '模板类型',
    template_html TEXT NOT NULL COMMENT '模板HTML',
    template_css TEXT COMMENT '模板CSS',
    template_js TEXT COMMENT '模板JavaScript',
    variables JSON COMMENT '模板变量',
    preview_image VARCHAR(500) COMMENT '预览图片',
    is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
    usage_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '使用次数',
    created_by INT UNSIGNED NOT NULL COMMENT '创建者ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_type (type),
    INDEX idx_is_active (is_active),
    INDEX idx_created_by (created_by),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告模板表';

-- 用户登录日志表（用于行为分析）
CREATE TABLE IF NOT EXISTS user_login_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
    logout_time TIMESTAMP NULL COMMENT '登出时间',
    session_duration INT UNSIGNED COMMENT '会话时长(秒)',
    INDEX idx_user_id (user_id),
    INDEX idx_login_time (login_time),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户登录日志表';

-- 插入默认广告位配置
INSERT INTO ad_placements (position, page_pattern, target_type, max_ads, rotation_type) VALUES
('header', '/*', 'all_users', 1, 'weighted'),
('footer', '/*', 'all_users', 1, 'weighted'),
('sidebar_right', '/*', 'all_users', 3, 'random'),
('content_top', '/dashboard*', 'registered_users', 1, 'weighted'),
('popup_center', '/*', 'new_users', 1, 'sequential');

-- 广告模板将通过管理界面创建
