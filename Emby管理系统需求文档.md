# Emby 管理系统 - 综合需求规格说明书（SRS）

## 1. 项目概述

### 1.1 项目背景
基于现有的Emby媒体服务器，开发一套完整的管理系统，用于用户管理、订单处理、代理商管理、钱包系统等功能。

### 1.2 项目目标
- 提供完整的用户生命周期管理
- 实现代理商分销体系
- 建立安全可靠的支付和钱包系统
- 提供灵活的订阅计划管理
- 实现基于角色的访问控制（RBAC）

## 2. 系统架构

### 2.1 技术栈
- 后端：基于RESTful API设计
- 数据库：关系型数据库（MySQL/PostgreSQL）
- 认证：基于JWT的身份验证
- 支付：多渠道支付集成

### 2.2 核心模块
1. 用户管理模块
2. Emby账户管理模块
3. 订单管理模块
4. 代理商管理模块
5. 钱包系统模块
6. 支付系统模块

## 3. 功能需求

### 3.1 用户管理
- 用户注册、登录、注销
- 用户信息管理
- 密码重置
- 账户状态管理
- Telegram集成

### 3.2 Emby账户管理
- Emby账户创建和分配
- 账户状态监控
- 订阅计划绑定
- 到期时间管理
- 集群分配

### 3.3 代理商系统
- 代理商注册和升级
- 邀请码生成和管理
- 佣金计算和结算
- 代理商报表
- 多级代理商体系

### 3.4 钱包系统
- 用户余额管理
- 充值功能
- 交易记录
- 冻结/解冻余额
- 管理员操作（充值/扣费）

### 3.5 订单系统
- 订单创建和管理
- 多种支付方式
- 订单状态跟踪
- 退款处理

## 4. API接口设计

### 4.1 代理商相关接口
```
GET /me/agent/dashboard - 代理商仪表板
GET /me/agent/users - 获取代理商用户列表
POST /me/agent/users - 创建代理商用户
POST /me/agent/orders - 创建代理商订单
GET /me/agent/commissions - 获取佣金记录
GET /me/agent/invitations - 获取邀请记录
GET /me/agent/reports - 获取代理商报表
```

### 4.2 管理员接口
```
GET /admin/agents - 获取代理商列表
POST /admin/agents/{id}/upgrade - 升级代理商
POST /admin/agents/{id}/credit - 代理商充值
POST /admin/agents/{id}/rebate-config - 配置返利
GET /admin/agents/reports - 代理商报表
```

### 4.3 钱包相关接口
```
GET /me/wallet - 获取钱包信息
GET /me/wallet/transactions - 获取交易记录
POST /wallet/recharges - 创建充值订单
GET /wallet/recharges/{id} - 获取充值订单详情
POST /wallet/recharges/{id}/cancel - 取消充值订单
```

### 4.4 支付相关接口
```
POST /payments/webhook/{channel} - 支付回调
POST /orders - 创建订单
POST /orders/{id}/pay-with-balance - 余额支付
POST /orders/{id}/pay - 第三方支付
```

### 4.5 管理员钱包接口
```
GET /admin/wallet/accounts - 获取钱包账户列表
POST /admin/wallet/{userId}/credit - 管理员充值
POST /admin/wallet/{userId}/debit - 管理员扣费
GET /admin/wallet/transactions - 获取所有交易记录
GET /admin/wallet/recharges - 获取所有充值记录
```

## 5. 数据库设计

### 5.1 核心表结构

#### User 用户表
```sql
id, email, password_hash, role, status, tg_id, tg_username, created_at, updated_at
```

#### EmbyAccount Emby账户表
```sql
id, username, display_name, owner_user_id, plan_id, status, expires_at, cluster_id, notes, created_at, updated_at
```

#### AgentProfile 代理商信息表
```sql
id, user_id, level, parent_agent_id, commission_rate, status, created_at, updated_at
```

#### AgentCommission 代理商佣金表
```sql
id, agent_id, source_user_id, order_id, amount, rate, credited_amount, status(pending|settled), created_at
```

#### AgentInvitation 代理商邀请表
```sql
id, agent_id, invite_code, invite_link, used_count, created_at
```

#### WalletAccount 钱包账户表
```sql
id, user_id, role_type(user|agent), balance DECIMAL(18,2), frozen_balance DECIMAL(18,2), currency CHAR(3), status(normal|frozen), created_at, updated_at
```

#### WalletTransaction 钱包交易表
```sql
id, wallet_account_id, type, amount, balance_before, balance_after, reference_id, reference_type, description, created_at
```

#### RechargeOrder 充值订单表
```sql
id, user_id, amount_expected, amount_paid, channel, channel_trade_no UNIQUE, status(pending|success|failed|closed), expire_at, paid_at, meta JSON, created_at, updated_at
```

## 6. 业务流程

### 6.1 充值流程
1. 用户创建充值订单（status=pending）
2. 跳转到支付渠道
3. 支付成功后，更新订单状态（status=success, amount_paid, paid_at）
4. 创建钱包交易记录（RECHARGE, +amount_paid）
5. 更新钱包余额

### 6.2 购买流程
1. 冻结用户余额（FREEZE）
2. 创建订单（PURCHASE）
3. 处理订单
4. 解冻余额（UNFREEZE）

### 6.3 管理员操作
- 管理员充值/扣费：创建WalletTransaction(ADMIN_CREDIT|ADMIN_DEBIT)
- 记录审计日志（AuditLog）
- 支持操作回滚（REVERSAL）

## 7. 技术要求

### 7.1 安全要求
- 实现基于角色的访问控制（RBAC）
- 所有敏感操作需要幂等性保证（Idempotency-Key）
- 支付回调验证
- 数据加密存储

### 7.2 性能要求
- API响应时间 < 500ms
- 支持并发用户数 > 1000
- 数据库查询优化

### 7.3 可靠性要求
- 系统可用性 > 99.9%
- 数据备份和恢复
- 错误监控和告警

## 8. 扩展功能

### 8.1 优惠券系统
- Coupon/PromoCode
- RedeemCode
- InvitationTicket

### 8.2 通知系统
- Notice/Wiki
- 系统公告
- 用户通知

### 8.3 抽奖系统
- Raffle/Prize/Entry
- 抽奖活动管理
- 奖品发放

### 8.4 审计系统
- AuditLog
- 操作日志记录
- 合规性审计

## 9. 测试环境信息

### 9.1 系统访问地址
- 旧版管理系统：https://ceshi.3777359.xyz
- 后台账号：web-admin
- 后台密码：web-admin_lhlqb3ea

### 9.2 数据库信息
- phpMyAdmin：http://152.53.36.152:39776/phpmyadmin/
- 数据库账号：ceshi_3777359_xy
- 数据库密码：WbcSWhWxmks4576K

### 9.3 Emby服务器
- Emby1：http://ceshi.3777359.xyz:8099 (root/123456)
- Emby2：http://ceshi.3777359.xyz:8199 (root/123456)

### 9.4 其他服务
- Jellyseerr：https://ceshi-qp.3777359.xyz (root/123456)

## 10. 开发计划

### 10.1 第一阶段（核心功能）
- 用户管理系统
- 基础Emby账户管理
- 简单订单系统

### 10.2 第二阶段（代理商系统）
- 代理商注册和管理
- 佣金计算系统
- 邀请码功能

### 10.3 第三阶段（钱包系统）
- 钱包账户管理
- 充值和支付集成
- 交易记录管理

### 10.4 第四阶段（高级功能）
- 优惠券系统
- 抽奖功能
- 完善的报表系统
