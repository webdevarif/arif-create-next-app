'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Heading, Text } from '@/components/common/typography';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CalendarIcon, 
  ChevronDown,
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Clock,
  AlertCircle,
  User,
  Mail,
  Phone,
  MapPin,
  Store,
  CalendarDays,
  CreditCard as CreditCardIcon,
  Activity,
  Crown,
  Users,
  CreditCard,
  Building,
  Shield,
  RefreshCw,
  Filter,
  Loader2,
  XCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { SUBSCRIPTION_PLANS } from '@/app/[locale]/lib/subscription-config';
import { cn } from '@/app/[locale]/lib/utils';
import { useIsMobile } from '@/app/[locale]/hooks/use-mobile';
import { SkeletonTable } from '@/components/common/skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { useManagementRedux } from '@/app/[locale]/hooks/useManagementRedux';

// Main Management Page Content
const PageContent = () => {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = params.locale as string;
  const t = useTranslations('Management');
  const [isPending, startTransition] = useTransition();
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    plan: '',
    billingCycle: 'monthly' as 'monthly' | 'yearly',
    status: 'active',
    paymentAmount: 0,
    paymentMethod: '' as string,
    transactionId: '' as string,
    endDate: undefined as Date | undefined,
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalUser, setModalUser] = useState<any>(null);
  const isMobile = useIsMobile();

  // Local state for UI
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [viewTypeLocal, setViewTypeLocal] = useState<'all' | 'users'>('all');

  // Add this effect to sync selectedDate with selectedUser.end_date when opening the dialog
  React.useEffect(() => {
    if (isUpdateDialogOpen && selectedUser?.end_date) {
      setSelectedDate(new Date(selectedUser.end_date));
    } else if (isUpdateDialogOpen) {
      setSelectedDate(undefined);
    }
  }, [isUpdateDialogOpen, selectedUser]);

  const {
    users,
    stats,
    usersLoading,
    statsLoading,
    actionLoading,
    usersError,
    statsError,
    actionError,
    pagination,
    viewType,
    loadUsers,
    loadStats,
    updateUserPlan,
    toggleUserStatus,
    deleteUser,
    updateFilters,
    resetFilters,
    updatePagination,
    changeViewType,
    clearAllErrors,
    clearActionState,
    filteredData,
    refetch,
  } = useManagementRedux();

  // Load initial data when component mounts
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      loadUsers();
      loadStats();
    }
  }, [status, session?.user?.role, loadUsers, loadStats]);

  // Show loading while session is loading
  if (status === 'loading') {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <SkeletonTable rows={5} columns={4} hasHeader={true} />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if user is admin (only after session is loaded)
  if (status === 'authenticated' && session?.user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">{t('accessDenied.title')}</CardTitle>
            <CardDescription className="text-center">
              {t('accessDenied.description')}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Get filtered data from Redux
  const filteredDataResult = filteredData(searchTerm, statusFilter, viewTypeLocal);

  // Pagination logic
  const totalPages = Math.ceil(filteredDataResult.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDataResult = filteredDataResult.slice(startIndex, endIndex);

  // Get status badge for users
  const getStatusBadge = (status: string, paymentStatus: string) => {
    if (status === 'active' && paymentStatus === 'paid') {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>;
    } else if (status === 'active' && paymentStatus === 'pending') {
      return <Badge className="bg-yellow-100 text-yellow-800">Pending Payment</Badge>;
    } else if (status === 'expired') {
      return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
    } else if (status === 'suspended') {
      return <Badge className="bg-gray-100 text-gray-800">Suspended</Badge>;
    } else {
      return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Handle plan update
  const handlePlanUpdate = async () => {
    if (!selectedUser || !updateForm.plan) return;
    
    startTransition(async () => {
      try {
        await updateUserPlan({
          userId: selectedUser.id,
          plan: updateForm.plan,
          billingCycle: updateForm.billingCycle,
          endDate: selectedDate,
          status: updateForm.status,
          locale: locale,
          paymentAmount: updateForm.paymentAmount > 0 ? updateForm.paymentAmount : undefined,
          paymentMethod: updateForm.paymentAmount > 0 ? updateForm.paymentMethod : undefined,
          transactionId: updateForm.transactionId,
        }).unwrap();
        
        toast.success('Plan updated successfully');
        setIsUpdateDialogOpen(false);
        setSelectedUser(null);
        setUpdateForm({ plan: '', billingCycle: 'monthly', status: 'active', paymentAmount: 0, paymentMethod: '', transactionId: '', endDate: undefined });
        refetch();
      } catch (err: any) {
        toast.error(err?.message || 'Failed to update plan');
      }
    });
  };

  // Handle user actions (toggle status, delete)
  const handleUserAction = async (userId: number, action: 'toggle' | 'delete') => {
    startTransition(async () => {
      try {
        if (action === 'toggle') {
          await toggleUserStatus(userId).unwrap();
          toast.success('User status updated successfully');
        } else if (action === 'delete') {
          await deleteUser(userId).unwrap();
          toast.success('User deleted successfully');
        }
        refetch();
      } catch (err: any) {
        toast.error(err?.message || 'Failed to perform action');
      }
    });
  };

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.thisMonthUsers || 0} new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.pendingPayments || 0} pending payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStores || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.totalOrders || 0} total orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">100%</div>
            <p className="text-xs text-muted-foreground">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unified Management Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Manage users, their plans, and subscription status</CardDescription>
            </div>
            <Button onClick={() => { refetch(); }} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className={cn("gap-4 mb-6", isMobile ? "flex flex-col" : "flex flex-row")}>
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>
            </div>
            <Select value={viewTypeLocal} onValueChange={(value: 'all' | 'users') => {
              changeViewType(value);
              setViewTypeLocal(value);
            }}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="View Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Items</SelectItem>
                <SelectItem value="users">Users Only</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => { 
              setSearchTerm(''); 
              setStatusFilter('all'); 
              changeViewType('all');
              setViewTypeLocal('all');
            }} variant="outline" size="sm" className="w-full sm:w-auto">
              <Filter className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>

          {/* Loading State */}
          {(usersLoading || statsLoading) ? (
            <div className="py-8">
              <SkeletonTable rows={10} columns={6} hasHeader={true} />
            </div>
          ) : (usersError || statsError) ? (
            <div className="text-center py-8 text-red-600">
              {usersError || statsError}
            </div>
          ) : (
            <>
              {/* Unified Table */}
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[800px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Stores</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedDataResult.map((item) => {
                      if (item.type === 'user') {
                        const user = item.data;
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{user.name}</div>
                                <div className="text-sm text-muted-foreground">{user.email}</div>
                                <div className="text-xs text-muted-foreground">ID: {user.id}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{user.plan}</Badge>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(user.subscription_status, user.payment_status)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {user.end_date ? format(new Date(user.end_date), 'MMM dd, yyyy') : 'N/A'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {user.stores_count} stores
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Sheet open={isUpdateDialogOpen && selectedUser?.id === user.id} onOpenChange={setIsUpdateDialogOpen}>
                                  <SheetTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setUpdateForm({ 
                                          plan: user.plan, 
                                          billingCycle: 'monthly', 
                                          status: user.subscription_status, 
                                          endDate: user.end_date ? new Date(user.end_date) : undefined,
                                          paymentAmount: user.amount || 0, 
                                          paymentMethod: user.payment_method || '',
                                          transactionId: user.transaction_id || '',
                                        });
                                        // Set the end date if user has one
                                        if (user.end_date) {
                                          setSelectedDate(new Date(user.end_date));
                                        } else {
                                          setSelectedDate(undefined);
                                        }
                                        setIsUpdateDialogOpen(true);
                                      }}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  </SheetTrigger>
                                  <SheetContent className="w-[500px] sm:w-[400px] overflow-y-auto bg-background/95 backdrop-blur-sm">
                                    <SheetHeader className="pb-6 mb-6 border-b border-border">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                          <User className="h-5 w-5 text-primary-foreground" />
                                        </div>
                                        <div>
                                          <SheetTitle className="text-xl font-semibold">
                                            {user.name}
                                          </SheetTitle>
                                          <SheetDescription className="text-sm text-muted-foreground mt-1">
                                            Manage user account & subscription
                                          </SheetDescription>
                                        </div>
                                      </div>
                                    </SheetHeader>
                                    
                                    <Tabs defaultValue="information" className="w-full">
                                      <TabsList className="w-full mb-6 bg-card/50 backdrop-blur-sm border border-border">
                                        <TabsTrigger value="information" className="flex-1 text-sm font-medium">Information</TabsTrigger>
                                        <TabsTrigger value="subscriptions" className="flex-1 text-sm font-medium">Subscriptions</TabsTrigger>
                                        <TabsTrigger value="upgrade-plans" className="flex-1 text-sm font-medium">Upgrade Plans</TabsTrigger>
                                      </TabsList>
                                      
                                      <TabsContent value="information" className="space-y-4">
                                        <div className="bg-card/60 backdrop-blur-sm rounded-lg p-4 border border-border">
                                          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                            <User className="h-4 w-4 text-primary" />
                                            Personal Details
                                          </h3>
                                          <div className="space-y-3">
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <User className="h-3 w-3" />
                                                Name
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.name}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Mail className="h-3 w-3" />
                                                Email
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.email || '-'}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Phone className="h-3 w-3" />
                                                Phone
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.phone}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <UserCheck className="h-3 w-3" />
                                                Username
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.username}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-2">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Activity className="h-3 w-3" />
                                                Status
                                              </span>
                                              <Badge variant={user.is_active ? "default" : "secondary"} className="text-xs">
                                                {user.is_active ? 'Active' : 'Inactive'}
                                              </Badge>
                                            </div>
                                          </div>
                                        </div>
                                      </TabsContent>
                                      
                                      <TabsContent value="subscriptions" className="space-y-4">
                                        <div className="bg-card/60 backdrop-blur-sm rounded-lg p-4 border border-border">
                                          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                                            <CreditCard className="h-4 w-4 text-primary" />
                                            Current Plan
                                          </h3>
                                          <div className="space-y-3">
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Crown className="h-3 w-3" />
                                                Plan
                                              </span>
                                              <Badge variant="outline" className="text-xs font-medium">
                                                {user.plan}
                                              </Badge>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Activity className="h-3 w-3" />
                                                Status
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.subscription_status}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <CalendarDays className="h-3 w-3" />
                                                End Date
                                              </span>
                                              <span className="text-sm font-medium text-foreground">
                                                {user.end_date ? format(new Date(user.end_date), 'MMM dd, yyyy') : '-'}
                                              </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2">
                                              <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                <Store className="h-3 w-3" />
                                                Stores
                                              </span>
                                              <span className="text-sm font-medium text-foreground">{user.stores_count}</span>
                                            </div>
                                          </div>
                                        </div>
                                      </TabsContent>
                                      
                                      <TabsContent value="upgrade-plans" className="space-y-4">
                                        <div className="bg-card/60 backdrop-blur-sm rounded-lg p-4 border border-border">
                                          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                                            <Zap className="h-4 w-4 text-primary" />
                                            Plan Management
                                          </h3>
                                          <div className="space-y-4">
                                            <div>
                                              <label className="text-sm font-medium text-foreground block mb-2">Select Plan</label>
                                              <Select value={updateForm.plan} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, plan: value }))}>
                                                <SelectTrigger className="bg-background border-border">
                                                  <SelectValue placeholder="Choose a plan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  {SUBSCRIPTION_PLANS.map((plan) => (
                                                    <SelectItem key={plan.handle} value={plan.handle}>
                                                      {plan.handle}
                                                    </SelectItem>
                                                  ))}
                                                </SelectContent>
                                              </Select>
                                            </div>

                                            <div>
                                              <label className="text-sm font-medium text-foreground block mb-2">Billing Cycle</label>
                                              <Select value={updateForm.billingCycle} onValueChange={(value: 'monthly' | 'yearly') => setUpdateForm(prev => ({ ...prev, billingCycle: value }))}>
                                                <SelectTrigger className="bg-background border-border">
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="monthly">Monthly</SelectItem>
                                                  <SelectItem value="yearly">Yearly</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>

                                            <div>
                                              <label className="text-sm font-medium text-foreground block mb-2">Status</label>
                                              <Select value={updateForm.status} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, status: value }))}>
                                                <SelectTrigger className="bg-background border-border">
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="active">Active</SelectItem>
                                                  <SelectItem value="suspended">Suspended</SelectItem>
                                                  <SelectItem value="expired">Expired</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>

                                            <div>
                                              <label className="text-sm font-medium text-foreground block mb-2">End Date</label>
                                              <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                                                <PopoverTrigger asChild>
                                                  <Button variant="outline" className="w-full justify-start bg-background border-border">
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {selectedDate ? format(selectedDate, "PPP") : "Pick date"}
                                                  </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0">
                                                  <Calendar
                                                    mode="single"
                                                    selected={selectedDate}
                                                    onSelect={setSelectedDate}
                                                    initialFocus
                                                  />
                                                </PopoverContent>
                                              </Popover>
                                            </div>

                                            <div>
                                              <label className="text-sm font-medium text-foreground block mb-2">Payment Details</label>
                                              <p className="text-xs text-muted-foreground mb-3">
                                                Enter payment details for this plan update
                                              </p>
                                              <div className="space-y-3">
                                                <div className="flex gap-2">
                                                  <Input
                                                    type="number"
                                                    placeholder="Amount"
                                                    value={updateForm.paymentAmount}
                                                    onChange={(e) => setUpdateForm(prev => ({ ...prev, paymentAmount: parseFloat(e.target.value) || 0 }))}
                                                    className="flex-1 bg-background border-border"
                                                  />
                                                  <Select value={updateForm.paymentMethod} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, paymentMethod: value }))}>
                                                    <SelectTrigger className="w-24 bg-background border-border">
                                                      <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                      <SelectItem value="bkash">bKash</SelectItem>
                                                      <SelectItem value="nagad">Nagad</SelectItem>
                                                      <SelectItem value="upay">Upay</SelectItem>
                                                      <SelectItem value="rocket">Rocket</SelectItem>
                                                      <SelectItem value="sure_cash">Sure Cash</SelectItem>
                                                      <SelectItem value="tap">Tap</SelectItem>
                                                      <SelectItem value="dbbl">DBBL</SelectItem>
                                                      <SelectItem value="visa">Visa</SelectItem>
                                                      <SelectItem value="mastercard">Mastercard</SelectItem>
                                                      <SelectItem value="cash">Cash</SelectItem>
                                                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                                    </SelectContent>
                                                  </Select>
                                                </div>
                                                <Input
                                                  type="text"
                                                  placeholder="Transaction ID (optional)"
                                                  value={updateForm.transactionId}
                                                  onChange={(e) => setUpdateForm(prev => ({ ...prev, transactionId: e.target.value }))}
                                                  className="w-full bg-background border-border"
                                                />
                                              </div>
                                            </div>

                                            <Button 
                                              variant="primary"
                                              className="w-full font-medium" 
                                              onClick={handlePlanUpdate}
                                              disabled={isPending}
                                            >
                                              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                              {isPending ? "Updating..." : "Update Plan"}
                                            </Button>
                                          </div>
                                        </div>
                                      </TabsContent>
                                    </Tabs>
                                  </SheetContent>
                                </Sheet>

                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUserAction(user.id, 'delete')}
                                  disabled={isPending}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      }
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center mt-4 gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">
                    {t('pagination.page', { current: currentPage, total: totalPages })}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage >= totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Mobile User Info Modal */}
      {showUserModal && modalUser && (
        <Sheet open={showUserModal} onOpenChange={setShowUserModal}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>User Details</SheetTitle>
            </SheetHeader>
            <div className="space-y-2">
              <div><span className="font-semibold">Name:</span> {modalUser.name}</div>
              <div><span className="font-semibold">Email:</span> {modalUser.email}</div>
              <div><span className="font-semibold">Phone:</span> {modalUser.phone}</div>
              <div><span className="font-semibold">Username:</span> {modalUser.username}</div>
              <div><span className="font-semibold">Role:</span> {modalUser.role}</div>
              <div><span className="font-semibold">Plan:</span> {modalUser.plan}</div>
              <div><span className="font-semibold">Status:</span> {modalUser.subscription_status}</div>
              <div><span className="font-semibold">Payment:</span> {modalUser.payment_status}</div>
              <div><span className="font-semibold">End Date:</span> {modalUser.end_date ? format(new Date(modalUser.end_date), 'PPP') : 'N/A'}</div>
              <div><span className="font-semibold">Stores:</span> {modalUser.stores_count}</div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
};

export default PageContent;