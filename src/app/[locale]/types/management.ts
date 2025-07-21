// Management Types
export interface UserWithSubscription {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
  role: string;
  is_active: boolean;
  plan: string;
  subscription_status: string;
  payment_status: string;
  end_date: string | null;
  created_at: string;
  stores_count: number;
  stores: StoreInfo[];
  amount?: number;
  payment_method?: string;
  transaction_id?: string;
}

export interface StoreInfo {
  id: number;
  name: string;
  url: string;
  is_verified: boolean;
  is_active: boolean;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ManagementFilters {
  search?: string;
  status?: string;
  payment_status?: string;
  plan?: string;
}

export interface ManagementStats {
  totalUsers: number;
  activeSubscriptions: number;
  pendingPayments: number;
  totalStores: number;
  totalOrders: number;
  totalRevenue: number;
  todayUsers: number;
  thisWeekUsers: number;
  thisMonthUsers: number;
}

export interface PlanUpdateData {
  userId: number;
  plan: string;
  billingCycle: 'monthly' | 'yearly';
  endDate?: Date;
  status?: string;
}

export interface UserDetails {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
  role: string;
  is_active: boolean;
  plan: string;
  created_at: Date;
  subscription?: {
    id: number;
    plan_name: string;
    status: string;
    billing_cycle: string;
    start_date: Date;
    end_date?: Date;
    next_billing_at?: Date;
    amount?: number;
    currency: string;
  };
  stores: Array<{
    id: number;
    name: string;
    url: string;
    is_verified: boolean;
    is_active: boolean;
    orders: Array<{
      id: number;
      order_status: string;
      created_at: Date;
      total_amount?: number;
    }>;
    customers: Array<{
      id: number;
      created_at: Date;
      total_orders: number;
      total_spent: number;
    }>;
  }>;
}

// API Response Types
export interface ManagementResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface UsersResponse {
  users: UserWithSubscription[];
  pagination: PaginationInfo;
}

export interface StatsResponse {
  stats: ManagementStats;
}

export interface UserDetailsResponse {
  user: UserDetails;
} 