import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Dashboard } from '../entities/dashboard.entity';
import { DashboardWidget } from '../entities/dashboard-widget.entity';
import { StatisticsSnapshot } from '../entities/statistics-snapshot.entity';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    @InjectRepository(Dashboard)
    private dashboardRepository: Repository<Dashboard>,
    @InjectRepository(DashboardWidget)
    private widgetRepository: Repository<DashboardWidget>,
    @InjectRepository(StatisticsSnapshot)
    private snapshotRepository: Repository<StatisticsSnapshot>,
    private dataSource: DataSource,
  ) {}

  async getDashboards(userId?: number) {
    const where: any = { is_public: true };
    if (userId) {
      // 获取公共仪表板和用户创建的仪表板
      return await this.dashboardRepository.find({
        where: [
          { is_public: true },
          { created_by: userId },
        ],
        order: { is_default: 'DESC', created_at: 'DESC' },
        relations: ['widgets'],
      });
    }

    return await this.dashboardRepository.find({
      where,
      order: { is_default: 'DESC', created_at: 'DESC' },
      relations: ['widgets'],
    });
  }

  async getDashboard(id: number) {
    const dashboard = await this.dashboardRepository.findOne({
      where: { id },
      relations: ['widgets'],
    });

    if (!dashboard) {
      throw new Error('仪表板不存在');
    }

    return dashboard;
  }

  async createDashboard(data: {
    name: string;
    description?: string;
    layout: any;
    widgets: any;
    is_public?: boolean;
    created_by: number;
  }) {
    const dashboard = this.dashboardRepository.create(data);
    return await this.dashboardRepository.save(dashboard);
  }

  async updateDashboard(id: number, data: Partial<Dashboard>) {
    const dashboard = await this.getDashboard(id);
    Object.assign(dashboard, data);
    return await this.dashboardRepository.save(dashboard);
  }

  async deleteDashboard(id: number) {
    const dashboard = await this.getDashboard(id);
    await this.dashboardRepository.remove(dashboard);
  }

  async getDashboardData(dashboardId: number) {
    const dashboard = await this.getDashboard(dashboardId);
    const widgetData = {};

    // 为每个小部件获取数据
    for (const widget of dashboard.widgets) {
      try {
        widgetData[widget.id] = await this.getWidgetData(widget);
      } catch (error) {
        this.logger.error(`获取小部件数据失败: ${widget.id}`, error);
        widgetData[widget.id] = { error: error.message };
      }
    }

    return {
      dashboard,
      data: widgetData,
    };
  }

  async getWidgetData(widget: DashboardWidget) {
    const { widget_type, config, data_source } = widget;

    switch (widget_type) {
      case 'metric':
        return await this.getMetricData(config, data_source);
      case 'chart':
        return await this.getChartData(config, data_source);
      case 'table':
        return await this.getTableData(config, data_source);
      case 'text':
        return await this.getTextData(config);
      default:
        throw new Error(`不支持的小部件类型: ${widget_type}`);
    }
  }

  private async getMetricData(config: any, dataSource: string) {
    switch (dataSource) {
      case 'users_total':
        const userCount = await this.dataSource.query('SELECT COUNT(*) as count FROM users');
        return { value: userCount[0].count, unit: '个', trend: '+5.2%' };

      case 'revenue_today':
        const todayRevenue = await this.dataSource.query(`
          SELECT COALESCE(SUM(amount), 0) as revenue 
          FROM payments 
          WHERE DATE(created_at) = CURDATE() AND status = 'completed'
        `);
        return { value: todayRevenue[0].revenue, unit: '元', trend: '+12.8%' };

      case 'active_servers':
        const serverCount = await this.dataSource.query(`
          SELECT COUNT(*) as count 
          FROM emby_clusters 
          WHERE status = 'active'
        `);
        return { value: serverCount[0].count, unit: '台', trend: '0%' };

      case 'pending_tickets':
        const ticketCount = await this.dataSource.query(`
          SELECT COUNT(*) as count 
          FROM tickets 
          WHERE status = 'open'
        `);
        return { value: ticketCount[0].count, unit: '个', trend: '-8.3%' };

      default:
        return { value: 0, unit: '', trend: '0%' };
    }
  }

  private async getChartData(config: any, dataSource: string) {
    switch (dataSource) {
      case 'user_growth':
        const userGrowth = await this.dataSource.query(`
          SELECT 
            DATE(created_at) as date,
            COUNT(*) as count
          FROM users 
          WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
          GROUP BY DATE(created_at) 
          ORDER BY date
        `);
        return {
          type: 'line',
          data: userGrowth,
          xAxis: 'date',
          yAxis: 'count',
        };

      case 'revenue_trend':
        const revenueTrend = await this.dataSource.query(`
          SELECT 
            DATE(created_at) as date,
            SUM(amount) as revenue
          FROM payments 
          WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            AND status = 'completed'
          GROUP BY DATE(created_at) 
          ORDER BY date
        `);
        return {
          type: 'bar',
          data: revenueTrend,
          xAxis: 'date',
          yAxis: 'revenue',
        };

      case 'revenue_by_plan':
        const revenueByPlan = await this.dataSource.query(`
          SELECT 
            p.name as plan_name,
            SUM(pay.amount) as revenue
          FROM payments pay
          JOIN orders o ON pay.order_id = o.id
          JOIN plans p ON o.plan_id = p.id
          WHERE pay.status = 'completed'
            AND pay.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
          GROUP BY p.id, p.name
          ORDER BY revenue DESC
        `);
        return {
          type: 'pie',
          data: revenueByPlan,
          labelField: 'plan_name',
          valueField: 'revenue',
        };

      case 'payment_methods':
        const paymentMethods = await this.dataSource.query(`
          SELECT 
            payment_method,
            COUNT(*) as count
          FROM payments 
          WHERE status = 'completed'
            AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
          GROUP BY payment_method
          ORDER BY count DESC
        `);
        return {
          type: 'doughnut',
          data: paymentMethods,
          labelField: 'payment_method',
          valueField: 'count',
        };

      default:
        return { type: 'line', data: [], xAxis: '', yAxis: '' };
    }
  }

  private async getTableData(config: any, dataSource: string) {
    switch (dataSource) {
      case 'recent_users':
        const recentUsers = await this.dataSource.query(`
          SELECT username, email, created_at, status
          FROM users 
          ORDER BY created_at DESC 
          LIMIT 10
        `);
        return {
          columns: ['用户名', '邮箱', '注册时间', '状态'],
          data: recentUsers,
        };

      case 'top_agents':
        const topAgents = await this.dataSource.query(`
          SELECT 
            u.username,
            COUNT(ac.id) as commission_count,
            SUM(ac.commission_amount) as total_commission
          FROM agent_commissions ac
          JOIN users u ON ac.agent_id = u.id
          WHERE ac.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
          GROUP BY ac.agent_id
          ORDER BY total_commission DESC
          LIMIT 10
        `);
        return {
          columns: ['代理商', '佣金次数', '总佣金'],
          data: topAgents,
        };

      default:
        return { columns: [], data: [] };
    }
  }

  private async getTextData(config: any) {
    // 文本小部件通常显示静态内容或简单的动态内容
    return {
      content: config.content || '暂无内容',
    };
  }

  async getSystemOverview() {
    // 获取系统整体概览数据
    const [
      userStats,
      revenueStats,
      serverStats,
      orderStats,
    ] = await Promise.all([
      this.getUserStats(),
      this.getRevenueStats(),
      this.getServerStats(),
      this.getOrderStats(),
    ]);

    return {
      users: userStats,
      revenue: revenueStats,
      servers: serverStats,
      orders: orderStats,
      lastUpdated: new Date(),
    };
  }

  private async getUserStats() {
    const [total, today, active] = await Promise.all([
      this.dataSource.query('SELECT COUNT(*) as count FROM users'),
      this.dataSource.query('SELECT COUNT(*) as count FROM users WHERE DATE(created_at) = CURDATE()'),
      this.dataSource.query('SELECT COUNT(*) as count FROM users WHERE status = "active"'),
    ]);

    return {
      total: total[0].count,
      today: today[0].count,
      active: active[0].count,
    };
  }

  private async getRevenueStats() {
    const [total, today, thisMonth] = await Promise.all([
      this.dataSource.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = "completed"'),
      this.dataSource.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE DATE(created_at) = CURDATE() AND status = "completed"'),
      this.dataSource.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE()) AND status = "completed"'),
    ]);

    return {
      total: total[0].total,
      today: today[0].total,
      thisMonth: thisMonth[0].total,
    };
  }

  private async getServerStats() {
    const [total, active, load] = await Promise.all([
      this.dataSource.query('SELECT COUNT(*) as count FROM emby_clusters'),
      this.dataSource.query('SELECT COUNT(*) as count FROM emby_clusters WHERE status = "active"'),
      this.dataSource.query('SELECT AVG(load_average) as avg_load FROM emby_clusters WHERE status = "active"'),
    ]);

    return {
      total: total[0].count,
      active: active[0].count,
      avgLoad: load[0].avg_load || 0,
    };
  }

  private async getOrderStats() {
    const [total, today, pending] = await Promise.all([
      this.dataSource.query('SELECT COUNT(*) as count FROM orders'),
      this.dataSource.query('SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURDATE()'),
      this.dataSource.query('SELECT COUNT(*) as count FROM orders WHERE status = "pending"'),
    ]);

    return {
      total: total[0].count,
      today: today[0].count,
      pending: pending[0].count,
    };
  }

  async saveStatisticsSnapshot(date: Date, type: 'daily' | 'weekly' | 'monthly') {
    const overview = await this.getSystemOverview();
    
    const snapshot = this.snapshotRepository.create({
      snapshot_date: date,
      snapshot_type: type,
      data: overview,
    });

    return await this.snapshotRepository.save(snapshot);
  }

  async getStatisticsHistory(type: 'daily' | 'weekly' | 'monthly', days: number = 30) {
    const snapshots = await this.snapshotRepository.find({
      where: { snapshot_type: type },
      order: { snapshot_date: 'DESC' },
      take: days,
    });

    return snapshots.reverse(); // 按时间正序返回
  }
}
