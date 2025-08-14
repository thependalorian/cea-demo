/**
 * User Management Component
 * 
 * Provides comprehensive user management functionality for administrators.
 * Features:
 * - View all users with pagination and search
 * - User profile management
 * - Role assignment and permissions
 * - User status management
 * - User analytics and insights
 * 
 * Location: /features/admin/users/UserManagement.tsx
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { Search, Filter, UserPlus, Edit, Eye, Shield, Activity, Mail, Phone, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
  last_login?: string;
  status?: string;
}

interface UserAnalytics {
  user_id: string;
  total_loans: number;
  approved_loans: number;
  rejected_loans: number;
  total_amount_borrowed: number;
  total_amount_repaid: number;
  default_rate: number;
  avg_loan_amount: number;
  login_frequency: number;
  last_activity: string;
  risk_score: number;
  engagement_score: number;
}

export const UserManagement = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userAnalytics, setUserAnalytics] = useState<Record<string, UserAnalytics>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  const ITEMS_PER_PAGE = 10;

  const fetchUserAnalytics = useCallback(async (userProfiles: UserProfile[]) => {
    try {
      const analytics: Record<string, UserAnalytics> = {};
      for (const user of userProfiles) {
        const { data: loanStats } = await supabase
          .from('loan_applications')
          .select('*')
          .eq('user_id', user.id);
        if (loanStats) {
          const totalLoans = loanStats.length;
          const approvedLoans = loanStats.filter(loan => loan.status === 'approved').length;
          const rejectedLoans = loanStats.filter(loan => loan.status === 'rejected').length;
          const totalAmount = loanStats.reduce((sum, loan) => sum + (loan.loan_amount || 0), 0);
          const avgAmount = totalLoans > 0 ? totalAmount / totalLoans : 0;
          const defaultRate = totalLoans > 0 ? (loanStats.filter(loan => loan.status === 'defaulted').length / totalLoans) * 100 : 0;
          analytics[user.id] = {
            user_id: user.id,
            total_loans: totalLoans,
            approved_loans: approvedLoans,
            rejected_loans: rejectedLoans,
            total_amount_borrowed: totalAmount,
            total_amount_repaid: 0,
            default_rate: defaultRate,
            avg_loan_amount: avgAmount,
            login_frequency: 0,
            last_activity: user.updated_at,
            risk_score: defaultRate > 20 ? 80 : defaultRate > 10 ? 60 : 30,
            engagement_score: totalLoans > 5 ? 90 : totalLoans > 2 ? 70 : 40,
          };
        }
      }
      setUserAnalytics(analytics);
    } catch (error) {
      console.error('Error fetching user analytics:', error);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      const { data: profiles, error, count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      toast({ title: 'Error', description: 'Failed to fetch users', variant: 'destructive' });
      return;
    }
    setUsers(profiles || []);
    setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
    await fetchUserAnalytics(profiles || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({ title: 'Error', description: 'Failed to fetch users', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [currentPage, fetchUserAnalytics, toast]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const filterUsers = useCallback(() => {
    let filtered = users;
    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone?.includes(searchQuery)
      );
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    if (roleFilter !== 'all') {
      if (roleFilter === 'admin') {
        filtered = filtered.filter(user => user.is_admin);
      } else {
        filtered = filtered.filter(user => !user.is_admin);
      }
    }
    setFilteredUsers(filtered);
  }, [users, searchQuery, statusFilter, roleFilter]);

  useEffect(() => {
    filterUsers();
  }, [filterUsers]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Calculate offset for pagination
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      
      // Fetch users from Supabase with pagination
      const { data: profiles, error, count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching users:', error);
        toast({
          title: "Error",
          description: "Failed to fetch users",
          variant: "destructive",
        });
        return;
      }

      setUsers(profiles || []);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
      
      // Fetch analytics for each user
      await fetchUserAnalytics(profiles || []);
      
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };


  const filterUsers = () => {
    let filtered = users;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone?.includes(searchQuery)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    // Apply role filter
    if (roleFilter !== 'all') {
      if (roleFilter === 'admin') {
        filtered = filtered.filter(user => user.is_admin);
      } else {
        filtered = filtered.filter(user => !user.is_admin);
      }
    }

    setFilteredUsers(filtered);
  };

  const updateUserRole = async (userId: string, isAdmin: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: isAdmin, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, is_admin: isAdmin } : user
      ));

      toast({
        title: "Success",
        description: `User role updated to ${isAdmin ? 'Admin' : 'Customer'}`,
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive",
      });
    }
  };

  const updateUserStatus = async (userId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, status } : user
      ));

      toast({
        title: "Success",
        description: `User status updated to ${status}`,
      });
    } catch (error) {
      console.error('Error updating user status:', error);
      toast({
        title: "Error",
        description: "Failed to update user status",
        variant: "destructive",
      });
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getEngagementScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground">
            Manage user accounts, roles, and permissions
          </p>
        </div>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({filteredUsers.length})</CardTitle>
          <CardDescription>
            Manage user accounts and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((user) => {
                const analytics = userAnalytics[user.id];
                return (
                  <div key={user.id} className="border rounded-lg p-4 hover:bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <UserPlus className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">
                            {user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'No Name'}
                          </div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                          {user.phone && (
                            <div className="text-sm text-muted-foreground flex items-center">
                              <Phone className="w-3 h-3 mr-1" />
                              {user.phone}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge variant={user.is_admin ? "default" : "secondary"}>
                          {user.is_admin ? "Admin" : "Customer"}
                        </Badge>
                        {analytics && (
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${getRiskScoreColor(analytics.risk_score)}`} />
                            <span className="text-sm text-muted-foreground">
                              Risk: {analytics.risk_score}%
                            </span>
                          </div>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>User Details</DialogTitle>
                              <DialogDescription>
                                Comprehensive user information and analytics
                              </DialogDescription>
                            </DialogHeader>
                            <Tabs defaultValue="profile" className="w-full">
                              <TabsList>
                                <TabsTrigger value="profile">Profile</TabsTrigger>
                                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                                <TabsTrigger value="actions">Actions</TabsTrigger>
                              </TabsList>
                              
                              <TabsContent value="profile" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-sm font-medium">Full Name</label>
                                    <p className="text-sm text-muted-foreground">
                                      {user.full_name || 'Not provided'}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Email</label>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Phone</label>
                                    <p className="text-sm text-muted-foreground">
                                      {user.phone || 'Not provided'}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Role</label>
                                    <p className="text-sm text-muted-foreground">
                                      {user.is_admin ? 'Admin' : 'Customer'}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Created</label>
                                    <p className="text-sm text-muted-foreground">
                                      {format(new Date(user.created_at), 'PPP')}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Last Updated</label>
                                    <p className="text-sm text-muted-foreground">
                                      {format(new Date(user.updated_at), 'PPP')}
                                    </p>
                                  </div>
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="analytics" className="space-y-4">
                                {analytics ? (
                                  <div className="grid grid-cols-2 gap-4">
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm">Loan Statistics</CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-2">
                                        <div className="flex justify-between">
                                          <span className="text-sm">Total Loans:</span>
                                          <span className="text-sm font-medium">{analytics.total_loans}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-sm">Approved:</span>
                                          <span className="text-sm font-medium text-green-600">{analytics.approved_loans}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-sm">Rejected:</span>
                                          <span className="text-sm font-medium text-red-600">{analytics.rejected_loans}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-sm">Avg Amount:</span>
                                          <span className="text-sm font-medium">N${analytics.avg_loan_amount.toLocaleString()}</span>
                                        </div>
                                      </CardContent>
                                    </Card>
                                    
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm">Risk Assessment</CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-2">
                                        <div className="flex justify-between">
                                          <span className="text-sm">Risk Score:</span>
                                          <span className={`text-sm font-medium ${getRiskScoreColor(analytics.risk_score)}`}>
                                            {analytics.risk_score}%
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-sm">Engagement:</span>
                                          <span className={`text-sm font-medium ${getEngagementScoreColor(analytics.engagement_score)}`}>
                                            {analytics.engagement_score}%
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-sm">Default Rate:</span>
                                          <span className="text-sm font-medium">{analytics.default_rate.toFixed(1)}%</span>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>
                                ) : (
                                  <p className="text-muted-foreground">No analytics available</p>
                                )}
                              </TabsContent>
                              
                              <TabsContent value="actions" className="space-y-4">
                                <div className="space-y-4">
                                  <div>
                                    <label className="text-sm font-medium">Role Management</label>
                                    <div className="flex space-x-2 mt-2">
                                      <Button
                                        variant={user.is_admin ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => updateUserRole(user.id, true)}
                                      >
                                        Make Admin
                                      </Button>
                                      <Button
                                        variant={!user.is_admin ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => updateUserRole(user.id, false)}
                                      >
                                        Make Customer
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="text-sm font-medium">Status Management</label>
                                    <div className="flex space-x-2 mt-2">
                                      {['active', 'inactive', 'suspended'].map((status) => (
                                        <Button
                                          key={status}
                                          variant={user.status === status ? "default" : "outline"}
                                          size="sm"
                                          onClick={() => updateUserStatus(user.id, status)}
                                        >
                                          {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </Button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </TabsContent>
                            </Tabs>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {filteredUsers.length === 0 && !loading && (
                <div className="text-center py-8 text-muted-foreground">
                  No users found matching your criteria
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default UserManagement; 