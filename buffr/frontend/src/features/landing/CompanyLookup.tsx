import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { Search, Building, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface Company {
  id: string;
  name: string;
  registrationNumber?: string;
  employeeCount?: number;
  partnershipStatus: 'active' | 'pending' | 'under_review' | 'inactive';
  salaryDeductionActive: boolean;
  totalLoans?: number;
  activeLoans?: number;
}

export const CompanyLookup: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: "Search Error",
        description: "Please enter a company name to search",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    
    try {
      const { data, error } = await supabase
        .from('company_partnership_lookup')
        .select(`
          id, 
          company_name, 
          registration_number,
          employee_count,
          partnership_status,
          salary_deduction_active,
          total_loans,
          active_loans
        `)
        .ilike('company_name', `%${searchTerm}%`)
        .limit(10);

      if (error) throw error;

      const mapped: Company[] = (data || []).map((c: {
        id: string;
        company_name: string;
        registration_number?: string | null;
        employee_count?: number | null;
        partnership_status?: Company['partnershipStatus'] | null;
        salary_deduction_active?: boolean | null;
        total_loans?: number | null;
        active_loans?: number | null;
      }) => ({
        id: c.id,
        name: c.company_name,
        registrationNumber: c.registration_number,
        employeeCount: c.employee_count,
        partnershipStatus: c.partnership_status || 'inactive',
        salaryDeductionActive: c.salary_deduction_active || false,
        totalLoans: c.total_loans || 0,
        activeLoans: c.active_loans || 0
      }));

      setCompanies(mapped);

      if (mapped.length === 0) {
        toast({
          title: "No Results",
          description: "No companies found matching your search. Contact us to add your employer!",
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: "Search Error",
        description: "Failed to search for companies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusInfo = (status: string, salaryDeductionActive: boolean) => {
    if (status === 'active' && salaryDeductionActive) {
      return {
        label: 'Verified Partner',
        color: 'bg-green-100 text-green-800',
        icon: <CheckCircle className="h-3 w-3" />,
        description: 'Ready for instant loan processing'
      };
    } else if (status === 'active') {
      return {
        label: 'Partner',
        color: 'bg-blue-100 text-blue-800',
        icon: <Building className="h-3 w-3" />,
        description: 'Partnership active, setting up salary deduction'
      };
    } else if (status === 'pending' || status === 'under_review') {
      return {
        label: 'Under Review',
        color: 'bg-yellow-100 text-yellow-800',
        icon: <Clock className="h-3 w-3" />,
        description: 'Partnership application being processed'
      };
    } else {
      return {
        label: 'Not Partnered',
        color: 'bg-gray-100 text-gray-800',
        icon: <AlertCircle className="h-3 w-3" />,
        description: 'Contact us to add this employer'
      };
    }
  };

  return (
    <Card className="w-full max-w-2xl bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5 text-blue-600" />
          Company Lookup
        </CardTitle>
        <CardDescription>
          Check if your employer is a verified Buffr partner for instant loan processing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex space-x-2 mb-4">
          <Input
            placeholder="Enter your company name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={isSearching}>
            {isSearching ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        {companies && companies.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-700">Search Results:</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {companies.map((company) => {
                const statusInfo = getStatusInfo(company.partnershipStatus, company.salaryDeductionActive);
                return (
                  <div 
                    key={company.id} 
                    className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-slate-900">{company.name}</h4>
                        <Badge className={statusInfo.color}>
                          {statusInfo.icon}
                          <span className="ml-1">{statusInfo.label}</span>
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">{statusInfo.description}</p>
                      {company.employeeCount && (
                        <p className="text-xs text-slate-500 mt-1">
                          {company.employeeCount.toLocaleString()} employees
                          {company.activeLoans && company.activeLoans > 0 && (
                            <span className="ml-2">• {company.activeLoans} active loans</span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start border-t border-slate-200 pt-4">
        <div className="w-full">
          <p className="text-sm text-slate-600 mb-3">
            Don't see your employer? We can help verify them as a Buffr partner.
          </p>
          <Button variant="outline" className="w-full" size="sm">
            Request Employer Partnership
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default CompanyLookup;