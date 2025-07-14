'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import DashLayout from '@/components/layouts/DashLayout';
import { Heading, Text } from '@/components/common/typography';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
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
  ChevronRight,
  Clock,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { SUBSCRIPTION_PLANS } from '@/app/[locale]/lib/subscription-config';
import { cn } from '@/app/[locale]/lib/utils';
import { useIsMobile } from '@/app/[locale]/hooks/use-mobile';
import { SkeletonTable } from '@/components/common/skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { useManagementRedux } from '@/app/[locale]/hooks/useManagementRedux';

// Main Management Page
const ManagementPage = () => {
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
    paymentMethod: '' as string
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalUser, setModalUser] = useState<any>(null);
  const isMobile = useIsMobile();

  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [processing, setProcessing] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Local state for UI
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [viewTypeLocal, setViewTypeLocal] = useState<'all' | 'users' | 'requests'>('all');

  // Add this effect to sync selectedDate with selectedUser.end_date when opening the dialog
  React.useEffect(() => {
    if (isUpdateDialogOpen && selectedUser?.end_date) {
      setSelectedDate(new Date(selectedUser.end_date));
    } else if (isUpdateDialogOpen) {
      setSelectedDate(undefined);
    }
  }, [isUpdateDialogOpen, selectedUser]);

  // Auto-calculate end date when billing cycle changes
  useEffect(() => {
    if (approveDialogOpen && billingCycle) {
      const today = new Date();
      let calculatedDate = new Date(today);
      
      if (billingCycle === 'monthly') {
        calculatedDate.setMonth(calculatedDate.getMonth() + 1);
      } else if (billingCycle === 'yearly') {
        calculatedDate.setFullYear(calculatedDate.getFullYear() + 1);
      }
      
      setEndDate(calculatedDate);
    }
  }, [billingCycle, approveDialogOpen]);

  const {
    users,
    planRequests,
    stats,
    usersLoading,
    planRequestsLoading,
    statsLoading,
    actionLoading,
    usersError,
    planRequestsError,
    statsError,
    actionError,
    pagination,
    viewType,
    loadUsers,
    loadPlanRequests,
    loadStats,
    updateUserPlan,
    toggleUserStatus,
    deleteUser,
    processPlanRequest,
    updateFilters,
    resetFilters,
    updatePagination,
    changeViewType,
    clearAllErrors,
    clearActionState,
    filteredData,
    refetch,
    refetchPlanRequests,
  } = useManagementRedux();

  // Load initial data when component mounts
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'admin') {
      loadUsers();
      loadPlanRequests();
      loadStats();
    }
  }, [status, session?.user?.role, loadUsers, loadPlanRequests, loadStats]);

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
              <CardTitle className="text-center text-red-600">{t('accessDenied.title')}</CardTitle>
              <CardDescription className="text-center">
                {t('accessDenied.description')}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </DashLayout>
    );
  }

  // Helper functions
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

  const getRequestStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Get filtered data from Redux
  const filteredDataResult = filteredData(searchTerm, statusFilter, viewTypeLocal);

  // Pagination
  const totalPages = Math.ceil(filteredDataResult.length / itemsPerPage);
  const paginatedData = filteredDataResult.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );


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
          locale,
          paymentAmount: updateForm.paymentAmount > 0 ? updateForm.paymentAmount : undefined,
          paymentMethod: updateForm.paymentMethod
        }).unwrap();
        toast.success(t('messages.planUpdated', { name: selectedUser.name }));
        setIsUpdateDialogOpen(false);
        setSelectedUser(null);
        setUpdateForm({ plan: '', billingCycle: 'monthly', status: 'active', paymentAmount: 0, paymentMethod: '' });
        setSelectedDate(undefined);
        refetch();
      } catch (err: any) {
        toast.error(err?.message || t('messages.failedUpdatePlan'));
      }
    });
  };

  const handleUserAction = async (userId: number, action: 'toggle' | 'delete') => {
    startTransition(async () => {
      try {
      if (action === 'toggle') {
          await toggleUserStatus(userId).unwrap();
      } else if (action === 'delete') {
          if (confirm(t('actions.confirmDelete'))) {
            await deleteUser(userId).unwrap();
          }
        }
      } catch (err: any) {
        toast.error(err?.message || t('messages.failedUpdateUser'));
      }
    });
  };

  const handleApprove = async () => {
    if (!selectedRequest || !endDate) return;
    setProcessing(true);
    try {
      await processPlanRequest({
        requestId: selectedRequest.id,
        adminNotes,
        status: 'approved',
        endDate: endDate.toISOString(),
        paymentAmount: paymentAmount > 0 ? paymentAmount : undefined,
        paymentMethod: paymentAmount > 0 ? paymentMethod : undefined,
        transactionId: transactionId || undefined,
        language: locale === 'bn' ? 'bn' : 'en'
      }).unwrap();
      toast.success(t('messages.requestApproved'));
      setApproveDialogOpen(false);
      setSelectedRequest(null);
      setAdminNotes('');
      setEndDate(undefined);
      setPaymentAmount(0);
      setPaymentMethod('');
      setTransactionId('');
      setBillingCycle('monthly');
      refetchPlanRequests();
      refetch();
    } catch (err: any) {
      toast.error(err?.message || t('messages.failedApprove'));
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    setProcessing(true);
    try {
      await processPlanRequest({
        requestId: selectedRequest.id,
        adminNotes,
        status: 'rejected',
        language: locale === 'bn' ? 'bn' : 'en'
      }).unwrap();
      toast.success(t('messages.requestRejected'));
      setRejectDialogOpen(false);
      setSelectedRequest(null);
      setAdminNotes('');
      setPaymentAmount(0);
      setPaymentMethod('');
      setTransactionId('');
      setBillingCycle('monthly');
      refetchPlanRequests();
      refetch();
    } catch (err: any) {
      toast.error(err?.message || t('messages.failedReject'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashLayout className="bg-card">
      <header className="space-y-2 mb-6">
        <Heading as="h3" size="2xl" className="text-2xl font-bold flex items-center gap-2">
          <Crown className="h-6 w-6 text-yellow-500" />
          {t('title')}
        </Heading>
        <Text as="p" className="text-sm text-muted-foreground">
          {t('description')}
        </Text>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('stats.totalUsers')}</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground">
              +{stats?.thisMonthUsers || 0} {t('stats.thisMonth')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('stats.activeSubscriptions')}</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
                  <p className="text-xs text-muted-foreground">
              {stats?.pendingPayments || 0} {t('stats.pendingPayments')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('stats.pendingRequests')}</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
            <div className="text-2xl font-bold">
              {planRequests.filter(req => req.status === 'pending').length}
            </div>
                  <p className="text-xs text-muted-foreground">
              {t('stats.planChangeRequests')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('stats.totalStores')}</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStores || 0}</div>
                  <p className="text-xs text-muted-foreground">
              {stats?.totalOrders || 0} {t('stats.totalOrders')}
                  </p>
                </CardContent>
              </Card>
            </div>

      {/* Unified Management Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
              <CardTitle>{t('table.title')}</CardTitle>
              <CardDescription>{t('table.description')}</CardDescription>
                  </div>
            <Button onClick={() => { refetch(); refetchPlanRequests(); }} variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4 mr-2" />
              {t('table.refresh')}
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
                  placeholder={t('table.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full"
                      />
                    </div>
                  </div>
            <Select value={viewTypeLocal} onValueChange={(value: 'all' | 'users' | 'requests') => {
              changeViewType(value);
              setViewTypeLocal(value);
            }}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t('table.viewType')} />
                    </SelectTrigger>
                    <SelectContent>
                <SelectItem value="all">{t('table.allItems')}</SelectItem>
                <SelectItem value="users">{t('table.usersOnly')}</SelectItem>
                <SelectItem value="requests">{t('table.requestsOnly')}</SelectItem>
                    </SelectContent>
                  </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t('table.status')} />
                    </SelectTrigger>
                    <SelectContent>
                <SelectItem value="all">{t('table.allStatus')}</SelectItem>
                <SelectItem value="active">{t('table.active')}</SelectItem>
                <SelectItem value="pending">{t('table.pending')}</SelectItem>
                <SelectItem value="expired">{t('table.expired')}</SelectItem>
                <SelectItem value="approved">{t('table.approved')}</SelectItem>
                <SelectItem value="rejected">{t('table.rejected')}</SelectItem>
                    </SelectContent>
                  </Select>
            <Button onClick={() => { 
              setSearchTerm(''); 
              setStatusFilter('all'); 
              changeViewType('all');
              setViewTypeLocal('all');
            }} variant="outline" size="sm" className="w-full sm:w-auto">
                    <Filter className="h-4 w-4 mr-2" />
              {t('table.clear')}
                  </Button>
                </div>

          {/* Loading State */}
          {(usersLoading || planRequestsLoading) ? (
                  <div className="py-8">
                    <SkeletonTable rows={10} columns={6} hasHeader={true} />
                  </div>
          ) : (usersError || planRequestsError) ? (
            <div className="text-center py-8 text-red-600">
              {usersError || planRequestsError}
            </div>
                ) : (
                  <>
              {/* Unified Table */}
                    <div className="w-full overflow-x-auto">
                <Table className="min-w-[800px]">
                        <TableHeader>
                          <TableRow>
                      <TableHead>{t('table.columns.type')}</TableHead>
                      <TableHead>{t('table.columns.userRequest')}</TableHead>
                      <TableHead>{t('table.columns.planDetails')}</TableHead>
                      <TableHead>{t('table.columns.status')}</TableHead>
                      <TableHead>{t('table.columns.updated')}</TableHead>
                      <TableHead>{t('table.columns.actions')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                    {paginatedData.map((item) => {
                      if (item.type === 'user') {
                        const user = item.data;
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <UserCheck className="h-4 w-4 text-blue-500" />
                                <span className="text-sm font-medium">{t('table.types.user')}</span>
                              </div>
                            </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{user.name}</div>
                                  <div className="text-sm text-muted-foreground">{user.email}</div>
                                <div className="text-xs text-muted-foreground">{t('table.details.id')} {user.id}</div>
                                </div>
                              </TableCell>
                            <TableCell>
                                <Badge variant="outline">{user.plan}</Badge>
                              <div className="text-xs text-muted-foreground mt-1">
                                {user.stores_count} {t('table.details.stores')}
                              </div>
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(user.subscription_status, user.payment_status)}
                              </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {format(new Date(item.updatedAt), 'MMM dd, yyyy')}
                              </div>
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
                                        setUpdateForm({ plan: user.plan, billingCycle: 'monthly', status: user.subscription_status, paymentAmount: 0, paymentMethod: '' });
                                            setIsUpdateDialogOpen(true);
                                          }}
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                        <DialogTitle>{t('dialogs.updatePlan.title', { name: user.name })}</DialogTitle>
                                          <DialogDescription>
                                          {t('dialogs.updatePlan.description')}
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <div>
                                            <label className="text-sm font-medium">{t('dialogs.updatePlan.selectPlan')}</label>
                                            <Select value={updateForm.plan} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, plan: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder={t('dialogs.updatePlan.choosePlan')} />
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
                                            <label className="text-sm font-medium">{t('dialogs.updatePlan.billingCycle')}</label>
                                            <Select value={updateForm.billingCycle} onValueChange={(value: 'monthly' | 'yearly') => setUpdateForm(prev => ({ ...prev, billingCycle: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder={t('dialogs.updatePlan.chooseBillingCycle')} />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="monthly">{t('dialogs.updatePlan.monthly')}</SelectItem>
                                                <SelectItem value="yearly">{t('dialogs.updatePlan.yearly')}</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <label className="text-sm font-medium">{t('dialogs.updatePlan.status')}</label>
                                            <Select value={updateForm.status} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, status: value }))}>
                                              <SelectTrigger>
                                                <SelectValue placeholder={t('dialogs.updatePlan.chooseStatus')} />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="active">{t('table.active')}</SelectItem>
                                                <SelectItem value="pending">{t('table.pending')}</SelectItem>
                                                <SelectItem value="expired">{t('table.expired')}</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          <div>
                                            <label className="text-sm font-medium">{t('dialogs.updatePlan.endDate')}</label>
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
                                                  {selectedDate ? format(selectedDate, "PPP") : t('dialogs.updatePlan.pickDate')}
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
                                            <label className="text-sm font-medium">{t('dialogs.updatePlan.paymentAmount')}</label>
                                        <div className="flex gap-2">
                                          <Input
                                            type="number"
                                            placeholder="0.00"
                                            value={updateForm.paymentAmount}
                                            onChange={(e) => setUpdateForm(prev => ({ ...prev, paymentAmount: parseFloat(e.target.value) || 0 }))}
                                            className="flex-1"
                                          />
                                                                                      <Select value={updateForm.paymentMethod} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, paymentMethod: value }))}>
                                              <SelectTrigger className="w-20">
                                                <SelectValue placeholder={t('dialogs.updatePlan.paymentMethod')} />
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
                                          </div>

                                          <Button 
                                            className="w-full" 
                                            onClick={handlePlanUpdate}
                                            disabled={isPending}
                                          >
                                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            {isPending ? t('dialogs.updatePlan.updating') : t('dialogs.updatePlan.updatePlan')}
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
                          </TableRow>
                        );
                      } else {
                        const request = item.data;
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-orange-500" />
                                <span className="text-sm font-medium">{t('table.types.request')}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{request.user?.name}</div>
                                <div className="text-sm text-muted-foreground">{request.user?.email}</div>
                                <div className="text-xs text-muted-foreground">{t('table.details.id')} {request.user?.id}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="text-sm">
                                  <span className="text-muted-foreground">{t('table.details.from')}</span> {request.current_plan}
                                </div>
                                <div className="text-sm">
                                  <span className="text-muted-foreground">{t('table.details.to')}</span> {request.requested_plan}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {request.request_type} {t('table.details.request')}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {getRequestStatusBadge(request.status)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {format(new Date(item.updatedAt), 'MMM dd, yyyy')}
                              </div>
                            </TableCell>
                            <TableCell>
                              {request.status === 'pending' && (
                                <div className="flex gap-2">
                                  <Dialog open={approveDialogOpen && selectedRequest?.id === request.id} onOpenChange={open => { setApproveDialogOpen(open); if (!open) setSelectedRequest(null); }}>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="success" onClick={() => { 
                                        setSelectedRequest(request); 
                                        setAdminNotes(''); 
                                        setEndDate(undefined); 
                                        setPaymentAmount(0); 
                                        setPaymentMethod(''); 
                                        setTransactionId('');
                                        setBillingCycle('monthly');
                                        setApproveDialogOpen(true); 
                                      }}>{t('actions.approve')}</Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-md">
                                      <DialogHeader>
                                        <DialogTitle className="text-lg">{t('dialogs.approveRequest.title')}</DialogTitle>
                                        <DialogDescription className="text-sm">
                                          {t('dialogs.approveRequest.description', { name: request.user?.name })}
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        {/* Billing Cycle and End Date in 2-column grid */}
                                        <div className="grid grid-cols-2 gap-4">
                                          {/* Billing Cycle */}
                                          <div>
                                            <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.billingCycle')}</label>
                                            <Select value={billingCycle} onValueChange={(value: 'monthly' | 'yearly') => setBillingCycle(value)}>
                                              <SelectTrigger className="w-full">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="monthly">{t('dialogs.updatePlan.monthly')}</SelectItem>
                                                <SelectItem value="yearly">{t('dialogs.updatePlan.yearly')}</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          {/* End Date */}
                                          <div>
                                            <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.endDate')}</label>
                                            <Popover>
                                              <PopoverTrigger asChild>
                                                <Button
                                                  variant="outline"
                                                  className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !endDate && "text-muted-foreground"
                                                  )}
                                                >
                                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                                  {endDate ? format(endDate, "PPP") : t('dialogs.approveRequest.selectEndDate')}
                                                </Button>
                                              </PopoverTrigger>
                                              <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                  mode="single"
                                                  selected={endDate}
                                                  onSelect={setEndDate}
                                                  initialFocus
                                                  disabled={(date) => date < new Date()}
                                                />
                                              </PopoverContent>
                                            </Popover>
                                          </div>
                                        </div>

                                        {/* Payment Amount */}
                                        <div>
                                          <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.paymentAmount')}</label>
                                          <div className="flex gap-2">
                                            <Input
                                              type="number"
                                              placeholder="0.00"
                                              value={paymentAmount}
                                              onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                                              className="flex-1"
                                            />
                                            <div className="flex items-center px-3 py-2 bg-muted border rounded-md text-sm font-medium">
                                              BDT
                                            </div>
                                          </div>
                                        </div>

                                        {/* Payment Method */}
                                        {paymentAmount > 0 && (
                                          <div>
                                            <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.paymentMethod')}</label>
                                            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                              <SelectTrigger>
                                                <SelectValue placeholder={t('dialogs.approveRequest.selectPaymentMethod')} />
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
                                        )}

                                        {/* Transaction ID */}
                                        {paymentAmount > 0 && (
                                          <div>
                                            <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.transactionId')}</label>
                                            <Input
                                              type="text"
                                              placeholder={t('dialogs.approveRequest.transactionPlaceholder')}
                                              value={transactionId}
                                              onChange={(e) => setTransactionId(e.target.value)}
                                              className="w-full"
                                            />
                                          </div>
                                        )}

                                        {/* Admin Notes */}
                                        <div>
                                          <label className="text-sm font-medium mb-2 block">{t('dialogs.approveRequest.adminNotes')}</label>
                                          <textarea 
                                            className="w-full border rounded-md p-2 text-sm resize-none" 
                                            value={adminNotes} 
                                            onChange={e => setAdminNotes(e.target.value)} 
                                            rows={3}
                                            placeholder={t('dialogs.approveRequest.adminNotesPlaceholder')}
                                          />
                                        </div>
                                      </div>
                                      <DialogFooter className="mt-6">
                                        <Button 
                                          onClick={handleApprove} 
                                          disabled={processing || !endDate} 
                                          variant="success" 
                                          className="w-full"
                                        >
                                          {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                          {processing ? t('dialogs.approveRequest.approving') : t('dialogs.approveRequest.approveUpdate')}
                                        </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                                  <Dialog open={rejectDialogOpen && selectedRequest?.id === request.id} onOpenChange={open => { setRejectDialogOpen(open); if (!open) setSelectedRequest(null); }}>
                                                                        <DialogTrigger asChild>
                                      <Button size="sm" variant="destructive" onClick={() => { setSelectedRequest(request); setAdminNotes(''); setPaymentAmount(0); setPaymentMethod(''); setTransactionId(''); setBillingCycle('monthly'); setRejectDialogOpen(true); }}>{t('actions.reject')}</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>{t('dialogs.rejectRequest.title')}</DialogTitle>
                                        <DialogDescription>{t('dialogs.rejectRequest.description')}</DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <label className="text-sm font-medium">{t('dialogs.rejectRequest.adminNotes')}</label>
                                        <textarea className="w-full border rounded p-2 text-sm" value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={2} />
                                      </div>
                                      <DialogFooter>
                                        <Button onClick={handleReject} disabled={processing} variant="destructive" className="w-full">
                                          {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                          {processing ? t('dialogs.rejectRequest.rejecting') : t('dialogs.rejectRequest.rejectRequest')}
                                  </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              )}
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
        </DashLayout>
      );
    };

    export default ManagementPage;