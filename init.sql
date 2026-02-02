-- 初始化数据库脚本
CREATE DATABASE IF NOT EXISTS emby_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE emby_management;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'agent', 'admin') DEFAULT 'user',
  status ENUM('active', 'inactive', 'suspended', 'banned') DEFAULT 'active',
  tg_id VARCHAR(50) NULL,
  tg_username VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_status (status),
  INDEX idx_tg_id (tg_id)
);

-- 创建套餐表
CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10,2) NOT NULL,
  duration_days INT NOT NULL,
  max_devices INT DEFAULT 1,
  features JSON NULL,
  status ENUM('active', 'inactive', 'archived') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_price (price)
);

-- 创建Emby账户表
CREATE TABLE IF NOT EXISTS emby_accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  owner_user_id INT UNSIGNED NOT NULL,
  plan_id INT UNSIGNED NOT NULL,
  status ENUM('active', 'expired', 'suspended', 'deleted') DEFAULT 'active',
  expires_at DATETIME NOT NULL,
  cluster_id INT DEFAULT 1,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_owner_user_id (owner_user_id),
  INDEX idx_plan_id (plan_id),
  INDEX idx_status (status),
  INDEX idx_expires_at (expires_at)
);

-- 创建订单表
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  plan_id INT UNSIGNED NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'paid', 'expired', 'cancelled', 'refunded') DEFAULT 'pending',
  payment_method VARCHAR(50) NULL,
  payment_id VARCHAR(100) NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_plan_id (plan_id),
  INDEX idx_status (status),
  INDEX idx_payment_id (payment_id),
  INDEX idx_expires_at (expires_at)
);

-- 插入初始数据
INSERT IGNORE INTO users (email, password_hash, role, status) VALUES
('admin@emby.local', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/hL/.HL9S.', 'admin', 'active'),
('agent@emby.local', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/hL/.HL9S.', 'agent', 'active'),
('user@emby.local', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/hL/.HL9S.', 'user', 'active');

-- 插入套餐数据
INSERT IGNORE INTO plans (name, description, price, duration_days, max_devices, features, status) VALUES
('月度会员', '30天Emby会员服务', 15.00, 30, 2, '["高清播放", "2个设备", "无广告"]', 'active'),
('季度会员', '90天Emby会员服务', 40.00, 90, 3, '["高清播放", "3个设备", "无广告", "优先支持"]', 'active'),
('年度会员', '365天Emby会员服务', 120.00, 365, 5, '["4K播放", "5个设备", "无广告", "优先支持", "独享线路"]', 'active');
