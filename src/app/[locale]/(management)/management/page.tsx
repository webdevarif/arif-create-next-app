'use client';

import React, { useState, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import DashLayout from '@/components/layouts/DashLayout';
import { Heading, Text } from '@/components/common/typography';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  CalendarIcon, 
  Loader2, 
  Search, 
  Filter, 
  RefreshCw, 
  Crown, 
  Zap, 
  Star, 
  Building, 
  Users, 
  CreditCard, 
  Bell, 
  Shield, 
  Settings,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-config';
import { cn } from '@/lib/utils';
import { useManagement } from '@/hooks/useManagement';
import { UserWithSubscription } from '@/types/management';
import { useIsMobile } from '@/hooks/use-mobile';
import { SkeletonTable } from '@/components/common/skeleton';
import { Skeleton } from '@/components/ui/skeleton';

// Main Management Page
const ManagementPage = () => {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = params.locale as string;
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    plan: '',
    billingCycle: 'monthly' as 'monthly' | 'yearly',
    status: 'active'
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalUser, setModalUser] = useState<any>(null);
  const isMobile = useIsMobile();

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
    loading,
    error,
    pagination,
    filters,
    stats,
    updateFilters,
    handleUpdateUserPlan,
    handleToggleUserStatus,
    handleDeleteUser,
    handleGetUserDetails,
    goToPage,
    changeLimit,
    resetFilters,
    refetch
  } = useManagement();

  // Show loading while session is loading
  if (status === 'loading') {
    return (
      <DashLayout className="bg-card">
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
      </DashLayout>
    );
  }

  // Check if user is admin (only after session is loaded)
  if (status === 'authenticated' && session?.user?.role !== 'admin') {
    return (
      <DashLayout className="bg-card">
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center text-red-600">Access Denied</CardTitle>
              <CardDescription className="text-center">
                You don't have permission to access the management dashboard.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </DashLayout>
    );
  }

  const getStatusBadge = (status: string, paymentStatus: string) => {
    if (status === 'active' && paymentStatus === 'paid') {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>;
    } else if (status === 'pending' && paymentStatus === 'unpaid') {
      return <Badge className="bg-yellow-100 text-yellow-800">Pending Payment</Badge>;
    } else if (status === 'expired') {
      return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
    } else if (status === 'no_subscription') {
      return <Badge className="bg-gray-100 text-gray-800">No Subscription</Badge>;
    }
    return <Badge variant="secondary">{status}</Badge>;
  };

  const handlePlanUpdate = async () => {
    if (!selectedUser || !updateForm.plan) return;

    startTransition(async () => {
      const result = await handleUpdateUserPlan(
        selectedUser.id,
        updateForm.plan,
        updateForm.billingCycle,
        selectedDate,
        updateForm.status,
        locale
      );

      if (result.success) {
        toast.success(`Plan updated successfully for ${selectedUser.name}. A notification has been sent to the user.`);
        setIsUpdateDialogOpen(false);
        setSelectedUser(null);
        setUpdateForm({ plan: '', billingCycle: 'monthly', status: 'active' });
        setSelectedDate(undefined);
      } else {
        toast.error(result.error || 'Failed to update plan');
      }
    });
  };

  const handleUserAction = async (userId: number, action: 'toggle' | 'delete') => {
    startTransition(async () => {
      if (action === 'toggle') {
        await handleToggleUserStatus(userId);
      } else if (action === 'delete') {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
          await handleDeleteUser(userId);
        }
      }
    });
  };

  return (
    <DashLayout className="bg-card">
      <header className="space-y-2 mb-6">
        <Heading as="h3" size="2xl" className="text-2xl font-bold flex items-center gap-2">
          <Crown className="h-6 w-6 text-yellow-500" />
          Management Dashboard
        </Heading>
        <Text as="p" className="text-sm text-muted-foreground">
          Manage users, subscriptions, and system operations.
        </Text>
      </header>

      <div className="mt-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    +{stats?.thisMonthUsers || 0} this month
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
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <Zap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${(stats?.totalRevenue || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Total revenue
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest user registrations and activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{user.plan}</Badge>
                        {getStatusBadge(user.subscription_status, user.payment_status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage user subscriptions and plans</CardDescription>
                  </div>
                  <Button onClick={refetch} variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Search and Filters */}
                <div className={cn("gap-4 mb-6", isMobile ? "flex flex-col" : "flex flex-row")}>
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name, email, phone, or ID..."
                        value={filters.search || ''}
                        onChange={(e) => updateFilters({ search: e.target.value })}
                        className="pl-10 w-full"
                      />
                    </div>
                  </div>
                  <Select value={filters.status || 'all'} onValueChange={(value) => updateFilters({ status: value === 'all' ? undefined : value })}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.payment_status || 'all'} onValueChange={(value) => updateFilters({ payment_status: value === 'all' ? undefined : value })}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Payment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payments</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={resetFilters} variant="outline" size="sm" className="w-full sm:w-auto">
                    <Filter className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>

                {loading ? (
                  <div className="py-8">
                    <SkeletonTable rows={10} columns={6} hasHeader={true} />
                  </div>
                ) : error ? (
                  <div className="text-center py-8 text-red-600">{error}</div>
                ) : (
                  <>
                    <div className="w-full overflow-x-auto">
                      <Table className="min-w-[600px]">
                        <TableHeader>
                          <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead className="hidden sm:table-cell">Plan</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="hidden sm:table-cell">Stores</TableHead>
                            <TableHead className="hidden sm:table-cell">End Date</TableHead>
                            <TableHead>Actions</TableHead>
                            <TableHead className="sm:hidden">Info</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map((user) => (
                            <TableRow key={user.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{user.name}</div>
                                  <div className="text-sm text-muted-foreground">{user.email}</div>
                                  <div className="text-xs text-muted-foreground">ID: {user.id}</div>
                                </div>
                              </TableCell>
                              <TableCell className="hidden sm:table-cell">
                                <Badge variant="outline">{user.plan}</Badge>
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(user.subscription_status, user.payment_status)}
                              </TableCell>
                              <TableCell className="hidden sm:table-cell">
                                <span className="text-sm">{user.stores_count} stores</span>
                              </TableCell>
                              <TableCell className="hidden sm:table-cell">
                                {user.end_date ? format(new Date(user.end_date), 'MMM dd, yyyy') : 'N/A'}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                    <Dialog open={isUpdateDialogOpen && selectedUser?.id === user.id} onOpenChange={setIsUpdateDialogOpen}>
                                      <DialogTrigger asChild>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            setSelectedUser(user);
                                            setUpdateForm({ plan: user.plan, billingCycle: 'monthly', status: user.subscription_status });
                                            setIsUpdateDialogOpen(true);
                                          }}
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                          <DialogTitle>Update Plan for {user.name}</DialogTitle>
                                          <DialogDescription>
                                            Change the user's subscription plan and billing cycle.
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <div>
                                            <label className="text-sm font-medium">Select Plan</label>
                                            <Select value={updateForm.plan} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, plan: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Choose a plan" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                {SUBSCRIPTION_PLANS.map((plan) => (
                                                  <SelectItem key={plan.handle} value={plan.handle}>
                                                    <div className="flex items-center gap-2">
                                                      {plan.handle === 'FREE' && <Star className="h-4 w-4" />}
                                                      {plan.handle === 'BASIC' && <Zap className="h-4 w-4" />}
                                                      {plan.handle === 'PRO' && <Crown className="h-4 w-4" />}
                                                      {plan.handle === 'ENTERPRISE' && <Building className="h-4 w-4" />}
                                                      {plan.handle}
                                                    </div>
                                                  </SelectItem>
                                                ))}
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <label className="text-sm font-medium">Billing Cycle</label>
                                            <Select value={updateForm.billingCycle} onValueChange={(value: 'monthly' | 'yearly') => setUpdateForm(prev => ({ ...prev, billingCycle: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Choose billing cycle" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="monthly">Monthly</SelectItem>
                                                <SelectItem value="yearly">Yearly</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <label className="text-sm font-medium">Status</label>
                                            <Select value={updateForm.status} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, status: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Choose status" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="expired">Expired</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <label className="text-sm font-medium">End Date (Optional)</label>
                                            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                                              <PopoverTrigger asChild>
                                                <Button
                                                  variant="outline"
                                                  className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !selectedDate && "text-muted-foreground"
                                                  )}
                                                >
                                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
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
                                            <div className="text-sm text-muted-foreground mt-2">
                                              End Date: {selectedUser?.end_date ? format(new Date(selectedUser.end_date), "PPP") : "Not set"}
                                            </div>
                                          </div>

                                          <Button 
                                            className="w-full" 
                                            onClick={handlePlanUpdate}
                                            disabled={isPending}
                                          >
                                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Update Plan
                                          </Button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleUserAction(user.id, 'toggle')}
                                      disabled={isPending}
                                    >
                                      {user.is_active ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                                    </Button>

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
                                <TableCell className="sm:hidden">
                                  <Button size="icon" variant="ghost" onClick={() => { setModalUser(user); setShowUserModal(true); }}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Mobile User Info Modal */}
                      {showUserModal && modalUser && (
                        <Dialog open={showUserModal} onOpenChange={setShowUserModal}>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>User Details</DialogTitle>
                            </DialogHeader>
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
                          </DialogContent>
                        </Dialog>
                      )}

                        {/* Pagination */}
                        <div className="flex items-center justify-center mt-4 gap-4">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(pagination.page - 1)}
                            disabled={!pagination.hasPrev}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="text-sm">
                            Page {pagination.page} of {pagination.totalPages}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => goToPage(pagination.page + 1)}
                            disabled={!pagination.hasNext}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>System Notifications</CardTitle>
                    <CardDescription>View and manage system-wide notifications</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                      Notifications management coming soon...
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </DashLayout>
      );
    };

    export default ManagementPage;