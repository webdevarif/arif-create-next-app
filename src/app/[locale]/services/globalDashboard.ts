import { db } from '@/app/[locale]/lib/db';

export interface GlobalStats {
  totalStores: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  monthlyGrowth: number;
  pendingOrders: number;
  completedOrders: number;
  newStores: number;
  activeStores: number;
}

export interface GlobalChartData {
  name: string;
  orders: number;
  revenue: number;
  customers: number;
  stores: number;
}

export interface StorePerformanceData {
  storeId: number;
  storeName: string;
  orders: number;
  revenue: number;
  customers: number;
  growth: number;
}

export interface OrderStatusData {
  name: string;
  value: number;
  color: string;
}

export class GlobalDashboardService {
  /**
   * Get comprehensive global statistics
   */
  static async getGlobalStats(): Promise<GlobalStats> {
    try {
      console.log('[GlobalDashboardService] Getting global stats');

      // Check if tables exist first
      try {
        await db.$queryRaw`SELECT 1 FROM stores LIMIT 1`;
        await db.$queryRaw`SELECT 1 FROM orders LIMIT 1`;
        await db.$queryRaw`SELECT 1 FROM customers LIMIT 1`;
      } catch (tableError) {
        console.log('[GlobalDashboardService] Tables don\'t exist, returning default stats');
        return {
          totalStores: 0,
          totalOrders: 0,
          totalCustomers: 0,
          totalRevenue: 0,
          monthlyGrowth: 0,
          pendingOrders: 0,
          completedOrders: 0,
          newStores: 0,
          activeStores: 0
        };
      }

      // Get total stores
      const totalStores = await db.stores.count();

      // Get total orders
      const totalOrders = await db.orders.count();

      // Get total customers
      const totalCustomers = await db.customers.count();

      // Get total revenue
      const revenueResult = await db.orders.aggregate({
        where: { 
          order_status: { in: ['completed', 'delivered'] }
        },
        _sum: { total_amount: true }
      });
      const totalRevenue = revenueResult._sum?.total_amount || 0;

      // Get pending orders
      const pendingOrders = await db.orders.count({
        where: { 
          order_status: 'pending'
        }
      });

      // Get completed orders
      const completedOrders = await db.orders.count({
        where: { 
          order_status: { in: ['completed', 'delivered'] }
        }
      });

      // Get new stores (this month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const newStores = await db.stores.count({
        where: {
          created_at: {
            gte: startOfMonth
          }
        }
      });

      // Get active stores (stores with orders in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const activeStores = await db.stores.count({
        where: {
          orders: {
            some: {
              created_at: {
                gte: thirtyDaysAgo
              }
            }
          }
        }
      });

      // Calculate monthly growth
      const lastMonthStart = new Date();
      lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
      lastMonthStart.setDate(1);
      lastMonthStart.setHours(0, 0, 0, 0);

      const lastMonthRevenue = await db.orders.aggregate({
        where: {
          order_status: { in: ['completed', 'delivered'] },
          created_at: {
            gte: lastMonthStart,
            lt: startOfMonth
          }
        },
        _sum: { total_amount: true }
      });

      const currentMonthRevenue = await db.orders.aggregate({
        where: {
          order_status: { in: ['completed', 'delivered'] },
          created_at: {
            gte: startOfMonth
          }
        },
        _sum: { total_amount: true }
      });

      const lastMonthAmount = lastMonthRevenue._sum?.total_amount || 0;
      const currentMonthAmount = currentMonthRevenue._sum?.total_amount || 0;
      
      const monthlyGrowth = lastMonthAmount > 0 
        ? ((currentMonthAmount - lastMonthAmount) / lastMonthAmount) * 100 
        : 0;

      const stats = {
        totalStores,
        totalOrders,
        totalCustomers,
        totalRevenue,
        monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
        pendingOrders,
        completedOrders,
        newStores,
        activeStores
      };

      console.log('[GlobalDashboardService] Global stats calculated:', stats);
      return stats;
    } catch (error) {
      console.error('[GlobalDashboardService] Error getting global stats:', error);
      return {
        totalStores: 0,
        totalOrders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        monthlyGrowth: 0,
        pendingOrders: 0,
        completedOrders: 0,
        newStores: 0,
        activeStores: 0
      };
    }
  }

  /**
   * Get chart data for the last 6 months
   */
  static async getChartData(): Promise<GlobalChartData[]> {
    try {
      const months = [];
      const currentDate = new Date();
      
      // Generate last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        months.push({
          start: date,
          end: new Date(date.getFullYear(), date.getMonth() + 1, 0),
          name: date.toLocaleDateString('en-US', { month: 'short' })
        });
      }

      const chartData: GlobalChartData[] = [];

      for (const month of months) {
        // Get orders for this month
        const orders = await db.orders.count({
          where: {
            created_at: {
              gte: month.start,
              lte: month.end
            }
          }
        });

        // Get revenue for this month
        const revenue = await db.orders.aggregate({
          where: {
            order_status: { in: ['completed', 'delivered'] },
            created_at: {
              gte: month.start,
              lte: month.end
            }
          },
          _sum: { total_amount: true }
        });

        // Get new customers for this month
        const customers = await db.customers.count({
          where: {
            created_at: {
              gte: month.start,
              lte: month.end
            }
          }
        });

        // Get new stores for this month
        const stores = await db.stores.count({
          where: {
            created_at: {
              gte: month.start,
              lte: month.end
            }
          }
        });

        chartData.push({
          name: month.name,
          orders,
          revenue: revenue._sum?.total_amount || 0,
          customers,
          stores
        });
      }

      return chartData;
    } catch (error) {
      console.error('[GlobalDashboardService] Error getting chart data:', error);
      throw error;
    }
  }

  /**
   * Get top performing stores
   */
  static async getTopStores(limit: number = 10): Promise<StorePerformanceData[]> {
    try {
      const topStores = await db.stores.findMany({
        select: {
          id: true,
          name: true,
          orders: {
            select: {
              id: true,
              total_amount: true,
              order_status: true,
              created_at: true
            }
          },
          customers: {
            select: {
              id: true
            }
          }
        },
        take: limit
      });

      const storePerformance = topStores.map((store: any) => {
        const totalOrders = store.orders.length;
        const totalRevenue = store.orders
          .filter((order: any) => ['completed', 'delivered'].includes(order.order_status))
          .reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0);
        const totalCustomers = store.customers.length;

        // Calculate growth (simplified - orders in last 30 days vs previous 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const recentOrders = store.orders.filter((order: any) => 
          order.created_at && order.created_at >= thirtyDaysAgo
        ).length;
        const previousOrders = store.orders.filter((order: any) => 
          order.created_at && order.created_at >= sixtyDaysAgo && order.created_at < thirtyDaysAgo
        ).length;

        const growth = previousOrders > 0 
          ? ((recentOrders - previousOrders) / previousOrders) * 100 
          : 0;

        return {
          storeId: store.id,
          storeName: store.name,
          orders: totalOrders,
          revenue: totalRevenue,
          customers: totalCustomers,
          growth: Math.round(growth * 100) / 100
        };
      });

      // Sort by revenue descending
      return storePerformance.sort((a: any, b: any) => b.revenue - a.revenue);
    } catch (error) {
      console.error('[GlobalDashboardService] Error getting top stores:', error);
      throw error;
    }
  }

  /**
   * Get order status distribution
   */
  static async getOrderStatusData(): Promise<OrderStatusData[]> {
    try {
      const statusCounts = await db.orders.groupBy({
        by: ['order_status'],
        _count: { order_status: true }
      });

      const colors = ['#00C49F', '#FFBB28', '#0088FE', '#FF8042', '#8884D8'];
      
      return statusCounts.map((status: any, index: number) => ({
        name: status.order_status.charAt(0).toUpperCase() + status.order_status.slice(1),
        value: status._count.order_status,
        color: colors[index % colors.length]
      }));
    } catch (error) {
      console.error('[GlobalDashboardService] Error getting order status data:', error);
      throw error;
    }
  }

  /**
   * Get all global dashboard data in one call
   */
  static async getGlobalDashboardData(): Promise<{
    stats: GlobalStats;
    chartData: GlobalChartData[];
    topStores: StorePerformanceData[];
    orderStatusData: OrderStatusData[];
  }> {
    try {
      const [stats, chartData, topStores, orderStatusData] = await Promise.all([
        this.getGlobalStats(),
        this.getChartData(),
        this.getTopStores(10),
        this.getOrderStatusData()
      ]);

      return {
        stats,
        chartData,
        topStores,
        orderStatusData
      };
    } catch (error) {
      console.error('[GlobalDashboardService] Error getting global dashboard data:', error);
      throw error;
    }
  }
} 