import { db } from '@/app/[locale]/lib/db';

export interface StoreStats {
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  monthlyGrowth: number;
  pendingOrders: number;
  completedOrders: number;
  newCustomers: number;
  repeatCustomers: number;
}

export interface ChartData {
  name: string;
  orders: number;
  revenue: number;
  customers: number;
}

export interface OrderStatusData {
  name: string;
  value: number;
  color: string;
}

export class StoreDashboardService {
  /**
   * Get comprehensive store statistics
   */
  static async getStoreStats(storeId: number): Promise<StoreStats> {
    try {
      console.log('[StoreDashboardService] Getting stats for store:', storeId);

      // Check if tables exist first
      try {
        await db.$queryRaw`SELECT 1 FROM orders LIMIT 1`;
        await db.$queryRaw`SELECT 1 FROM customers LIMIT 1`;
      } catch (tableError) {
        console.log('[StoreDashboardService] Tables don\'t exist, returning default stats');
        return {
          totalOrders: 0,
          totalCustomers: 0,
          totalRevenue: 0,
          monthlyGrowth: 0,
          pendingOrders: 0,
          completedOrders: 0,
          newCustomers: 0,
          repeatCustomers: 0
        };
      }

      // Get total orders
      const totalOrders = await db.orders.count({
        where: { store_id: storeId }
      });

      // Get total customers
      const totalCustomers = await db.customers.count({
        where: { store_id: storeId }
      });

      // Get total revenue
      const revenueResult = await db.orders.aggregate({
        where: { 
          store_id: storeId,
          order_status: { in: ['completed', 'delivered'] }
        },
        _sum: { total_amount: true }
      });
      const totalRevenue = revenueResult._sum?.total_amount || 0;

      // Get pending orders
      const pendingOrders = await db.orders.count({
        where: { 
          store_id: storeId,
          order_status: 'pending'
        }
      });

      // Get completed orders
      const completedOrders = await db.orders.count({
        where: { 
          store_id: storeId,
          order_status: { in: ['completed', 'delivered'] }
        }
      });

      // Get new customers (this month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const newCustomers = await db.customers.count({
        where: {
          store_id: storeId,
          created_at: {
            gte: startOfMonth
          }
        }
      });

      // Get repeat customers (customers with more than 1 order)
      const repeatCustomersResult = await db.orders.groupBy({
        by: ['customer_id'],
        where: { store_id: storeId },
        _count: { customer_id: true }
      });
      const repeatCustomers = repeatCustomersResult.filter((c: any) => c._count.customer_id > 1).length;

      // Calculate monthly growth (simplified - you can enhance this)
      const lastMonthStart = new Date();
      lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
      lastMonthStart.setDate(1);
      lastMonthStart.setHours(0, 0, 0, 0);

      const lastMonthRevenue = await db.orders.aggregate({
        where: {
          store_id: storeId,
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
          store_id: storeId,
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
        totalOrders,
        totalCustomers,
        totalRevenue,
        monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
        pendingOrders,
        completedOrders,
        newCustomers,
        repeatCustomers
      };

      console.log('[StoreDashboardService] Stats calculated:', stats);
      return stats;
    } catch (error) {
      console.error('[StoreDashboardService] Error getting store stats:', error);
      // Return default stats instead of throwing
      return {
        totalOrders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        monthlyGrowth: 0,
        pendingOrders: 0,
        completedOrders: 0,
        newCustomers: 0,
        repeatCustomers: 0
      };
    }
  }

  /**
   * Get chart data for the last 6 months
   */
  static async getChartData(storeId: number): Promise<ChartData[]> {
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

      const chartData: ChartData[] = [];

      for (const month of months) {
        // Get orders for this month
        const orders = await db.orders.count({
          where: {
            store_id: storeId,
            created_at: {
              gte: month.start,
              lte: month.end
            }
          }
        });

        // Get revenue for this month
        const revenue = await db.orders.aggregate({
          where: {
            store_id: storeId,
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
            store_id: storeId,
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
          customers
        });
      }

      return chartData;
    } catch (error) {
      console.error('[StoreDashboardService] Error getting chart data:', error);
      throw error;
    }
  }

  /**
   * Get order status distribution
   */
  static async getOrderStatusData(storeId: number): Promise<OrderStatusData[]> {
    try {
      const statusCounts = await db.orders.groupBy({
        by: ['order_status'],
        where: { store_id: storeId },
        _count: { order_status: true }
      });

      const colors = ['#00C49F', '#FFBB28', '#0088FE', '#FF8042', '#8884D8'];
      
      return statusCounts.map((status: any, index: number) => ({
        name: status.order_status.charAt(0).toUpperCase() + status.order_status.slice(1),
        value: status._count.order_status,
        color: colors[index % colors.length]
      }));
    } catch (error) {
      console.error('[StoreDashboardService] Error getting order status data:', error);
      throw error;
    }
  }

  /**
   * Get all dashboard data in one call
   */
  static async getDashboardData(storeId: number): Promise<{
    stats: StoreStats;
    chartData: ChartData[];
    orderStatusData: OrderStatusData[];
  }> {
    try {
      const [stats, chartData, orderStatusData] = await Promise.all([
        this.getStoreStats(storeId),
        this.getChartData(storeId),
        this.getOrderStatusData(storeId)
      ]);

      return {
        stats,
        chartData,
        orderStatusData
      };
    } catch (error) {
      console.error('[StoreDashboardService] Error getting dashboard data:', error);
      throw error;
    }
  }
} 