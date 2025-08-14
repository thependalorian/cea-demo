/**
 * Company Management Component
 * 
 * Provides comprehensive company management functionality for administrators.
 * Features:
 * - View all partner companies
 * - Company profile management
 * - Company settings configuration
 * - Employee management
 * - Company analytics and insights
 * 
 * Location: /features/admin/companies/CompanyManagement.tsx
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
import { Search, Filter, Building2, UserPlus, Edit, Eye, Users, Mail, Phone, MapPin, Calendar, DollarSign, Activity, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

interface Company {
  id: string;
  company_name: string;
  company_registration_number?: string;
  industry_sector?: string;
  street_address?: string;
  city: string;
  postal_code: string;
  primary_contact_name?: string;
  primary_contact_phone?: string;
  primary_contact_email?: string;
  website_url?: string;
  partnership_status?: 'prospective' | 'under_review' | 'active' | 'suspended' | 'terminated';
  created_at: string;
  updated_at: string;
  total_employees?: number;
  credit_limit?: number;
  current_exposure?: number;
  default_rate?: number;
}

interface CompanyEmployee {
  id: string;
  company_id: string;
  user_id: string;
  position: string;
  department: string;
  hire_date: string;
  status: string;
  salary?: number;
  user_profile: {
    full_name: string;
    email: string;
    phone?: string;
  };
}

export const CompanyManagement = () => {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyEmployees, setCompanyEmployees] = useState<Record<string, CompanyEmployee[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const ITEMS_PER_PAGE = 10;

  const fetchCompanyEmployees = useCallback(async (companiesData: Company[]) => {
    try {
      const employees: Record<string, CompanyEmployee[]> = {};
      for (const company of companiesData) {
        const { data: employeesData } = await supabase
          .from('employee_verifications')
          .select('*')
          .eq('company_id', company.id);
        employees[company.id] = employeesData || [];
      }
      setCompanyEmployees(employees);
    } catch (error) {
      console.error('Error fetching company employees:', error);
    }
  }, []);

  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      const { data: companiesData, error, count } = await supabase
        .from('partner_companies')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching companies:', error);
        toast({
          title: "Error",
          description: "Failed to fetch companies",
          variant: "destructive",
        });
        return;
      }

      setCompanies(companiesData || []);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
      await fetchCompanyEmployees(companiesData || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast({
        title: "Error",
        description: "Failed to fetch companies",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, fetchCompanyEmployees, toast]);

  useEffect(() => {
    void fetchCompanies();
  }, [fetchCompanies]);

  const filterCompanies = useCallback(() => {
    let filtered = companies;

    if (searchQuery) {
      filtered = filtered.filter(company =>
        (company.company_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (company.company_registration_number || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (company.primary_contact_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (company.primary_contact_email || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(company => company.partnership_status === statusFilter);
    }

    if (industryFilter !== 'all') {
      filtered = filtered.filter(company => company.industry_sector === industryFilter);
    }

    setFilteredCompanies(filtered);
  }, [companies, searchQuery, statusFilter, industryFilter]);

  useEffect(() => {
    filterCompanies();
  }, [filterCompanies]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      
      const { data: companiesData, error, count } = await supabase
        .from('partner_companies')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching companies:', error);
        toast({
          title: "Error",
          description: "Failed to fetch companies",
          variant: "destructive",
        });
        return;
      }

      setCompanies(companiesData || []);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
      
      // Fetch employees for each company
      await fetchCompanyEmployees(companiesData || []);
      
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast({
        title: "Error",
        description: "Failed to fetch companies",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  

  

  const updateCompanyStatus = async (companyId: string, status: Company['partnership_status'] | string) => {
    try {
      const { error } = await supabase
        .from('partner_companies')
        .update({ partnership_status: status, updated_at: new Date().toISOString() })
        .eq('id', companyId);

      if (error) {
        throw error;
      }

      setCompanies(companies.map(company => 
        company.id === companyId ? { ...company, partnership_status: status as Company['partnership_status'] } : company
      ));

      toast({
        title: "Success",
        description: `Company status updated to ${status}`,
      });
    } catch (error) {
      console.error('Error updating company status:', error);
      toast({
        title: "Error",
        description: "Failed to update company status",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'suspended': return 'bg-red-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const industries = [
    'Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 
    'Manufacturing', 'Construction', 'Transportation', 'Agriculture', 'Other'
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Company Management</h1>
          <p className="text-muted-foreground">
            Manage partner companies and their configurations
          </p>
        </div>
        <Button>
          <Building2 className="w-4 h-4 mr-2" />
          Add Company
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
                  placeholder="Search companies by name, registration number, or contact person..."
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
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {industries.map(industry => (
                  <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Companies Table */}
      <Card>
        <CardHeader>
          <CardTitle>Partner Companies ({filteredCompanies.length})</CardTitle>
          <CardDescription>
            Manage partner companies and their settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCompanies.map((company) => {
                const employees = companyEmployees[company.id] || [];
                return (
                  <div key={company.id} className="border rounded-lg p-4 hover:bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">{company.company_name}</div>
                   <div className="text-sm text-muted-foreground">
                     Reg: {company.company_registration_number}
                   </div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                             {company.city}{company.street_address ? `, ${company.street_address}` : ''}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            {employees.length} employees
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                         <Badge variant="outline">{company.industry_sector}</Badge>
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(company.partnership_status)}`} />
                        {/* risk_score not present in schema; show current exposure if available */}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl">
                            <DialogHeader>
                               <DialogTitle>{company.company_name}</DialogTitle>
                              <DialogDescription>
                                Company details and management
                              </DialogDescription>
                            </DialogHeader>
                            <Tabs defaultValue="details" className="w-full">
                              <TabsList>
                                <TabsTrigger value="details">Details</TabsTrigger>
                                <TabsTrigger value="employees">Employees</TabsTrigger>
                                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                                <TabsTrigger value="actions">Actions</TabsTrigger>
                              </TabsList>
                              
                              <TabsContent value="details" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-sm font-medium">Company Name</label>
                                     <p className="text-sm text-muted-foreground">{company.company_name}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Registration Number</label>
                                     <p className="text-sm text-muted-foreground">{company.company_registration_number}</p>
                                  </div>
                                  <div>
                                     <label className="text-sm font-medium">Industry Sector</label>
                                     <p className="text-sm text-muted-foreground">{company.industry_sector || 'N/A'}</p>
                                  </div>
                                  <div>
                                     <label className="text-sm font-medium">Website</label>
                                     <p className="text-sm text-muted-foreground">{company.website_url || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Address</label>
                                     <p className="text-sm text-muted-foreground">{company.street_address || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">City</label>
                                    <p className="text-sm text-muted-foreground">{company.city}</p>
                                  </div>
                                  <div>
                                     <label className="text-sm font-medium">Primary Contact</label>
                                     <p className="text-sm text-muted-foreground">{company.primary_contact_name || 'N/A'}</p>
                                  </div>
                                  <div>
                                     <label className="text-sm font-medium">Contact Email</label>
                                     <p className="text-sm text-muted-foreground">{company.primary_contact_email || 'N/A'}</p>
                                  </div>
                                  <div>
                                     <label className="text-sm font-medium">Contact Phone</label>
                                     <p className="text-sm text-muted-foreground">{company.primary_contact_phone || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Website</label>
                                    <p className="text-sm text-muted-foreground">{company.website_url || 'Not provided'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Credit Limit</label>
                                    <p className="text-sm text-muted-foreground">
                                      {company.credit_limit ? `N$${company.credit_limit.toLocaleString()}` : 'Not set'}
                                    </p>
                                  </div>
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="employees" className="space-y-4">
                                <div className="flex justify-between items-center">
                                  <h3 className="text-lg font-medium">Employees ({employees.length})</h3>
                                  <Button size="sm">
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Add Employee
                                  </Button>
                                </div>
                                
                                {employees.length > 0 ? (
                                  <div className="space-y-2">
                                    {employees.map((employee) => (
                                      <div key={employee.id} className="border rounded p-3">
                                        <div className="flex justify-between items-center">
                                          <div>
                                            <div className="font-medium">{employee.user_profile.full_name}</div>
                                            <div className="text-sm text-muted-foreground">{employee.position}</div>
                                            <div className="text-sm text-muted-foreground">{employee.department}</div>
                                          </div>
                                          <div className="flex items-center space-x-2">
                                            <Badge variant="outline">{employee.status}</Badge>
                                            <Button variant="outline" size="sm">
                                              <Edit className="w-3 h-3" />
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-muted-foreground">No employees found</p>
                                )}
                              </TabsContent>
                              
                              <TabsContent value="analytics" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm">Company Metrics</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                      <div className="flex justify-between">
                                        <span className="text-sm">Employees:</span>
                                        <span className="text-sm font-medium">{employees.length}</span>
                                      </div>
                                      <div className="flex justify-between">
                                      <span className="text-sm">Website:</span>
                                      <span className="text-sm font-medium">{company.website_url || 'N/A'}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-sm">Credit Limit:</span>
                                        <span className="text-sm font-medium">
                                          {company.credit_limit ? `N$${company.credit_limit.toLocaleString()}` : 'N/A'}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                      <span className="text-sm">Current Exposure:</span>
                                      <span className="text-sm font-medium">
                                        {company.current_exposure ? `N$${Number(company.current_exposure).toLocaleString()}` : 'N/A'}
                                      </span>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  
                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm">Status</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                      <div className="flex items-center space-x-2">
                                        <div className={`w-3 h-3 rounded-full ${getStatusColor(company.partnership_status)}`} />
                                        <span className="text-sm capitalize">{company.partnership_status}</span>
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        Created: {format(new Date(company.created_at), 'PPP')}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        Updated: {format(new Date(company.updated_at), 'PPP')}
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>
                              </TabsContent>
                              
                              <TabsContent value="actions" className="space-y-4">
                                <div className="space-y-4">
                                  <div>
                                    <label className="text-sm font-medium">Status Management</label>
                                    <div className="flex space-x-2 mt-2">
                                      {['prospective', 'under_review', 'active', 'suspended', 'terminated'].map((status) => (
                                        <Button
                                          key={status}
                                          variant={company.partnership_status === status ? "default" : "outline"}
                                          size="sm"
                                          onClick={() => updateCompanyStatus(company.id, status)}
                                        >
                                          {status.replace('_', ' ')}
                                        </Button>
                                      ))}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="text-sm font-medium">Quick Actions</label>
                                    <div className="flex space-x-2 mt-2">
                                      <Button variant="outline" size="sm">
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit Company
                                      </Button>
                                      <Button variant="outline" size="sm">
                                        <Users className="w-4 h-4 mr-2" />
                                        Manage Employees
                                      </Button>
                                      <Button variant="outline" size="sm">
                                        <DollarSign className="w-4 h-4 mr-2" />
                                        Set Credit Limit
                                      </Button>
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
              
              {filteredCompanies.length === 0 && !loading && (
                <div className="text-center py-8 text-muted-foreground">
                  No companies found matching your criteria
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

export default CompanyManagement; 