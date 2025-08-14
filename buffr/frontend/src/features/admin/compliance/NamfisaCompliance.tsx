import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNamfisaComplianceStatus, useNamfisaReports, useSubmitNamfisaReport, useUpdateNamfisaCompliance } from "@/services/compliance";
import { Loader2, RefreshCw, Check, AlertCircle, Clock, FileText, Calendar, Upload } from "lucide-react";
import { format } from "date-fns";
import CardShell from "@/components/layout/CardShell";

// Form schema for NAMFISA compliance
const complianceFormSchema = z.object({
  license_number: z.string().min(1, "License number is required"),
  license_type: z.string().min(1, "License type is required"),
  license_status: z.string().min(1, "License status is required"),
  application_date: z.string().optional(),
  approval_date: z.string().optional(),
  expiry_date: z.string().optional(),
  renewal_due_date: z.string().optional(),
  compliance_officer_name: z.string().min(1, "Compliance officer name is required"),
  compliance_officer_email: z.string().email("Invalid email address"),
  compliance_officer_phone: z.string().optional(),
  aml_compliance_status: z.string().optional(),
  kyc_compliance_status: z.string().optional(),
  data_protection_status: z.string().optional(),
  monthly_reporting_enabled: z.boolean().default(true),
  quarterly_reporting_enabled: z.boolean().default(true),
  annual_reporting_enabled: z.boolean().default(true),
});

type ComplianceFormValues = z.infer<typeof complianceFormSchema>;

export const NamfisaCompliance = () => {
  const { toast } = useToast();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  
  // Fetch NAMFISA compliance status
  const { 
    data: complianceStatus, 
    isLoading: isLoadingCompliance, 
    error: complianceError 
  } = useNamfisaComplianceStatus();
  
  // Fetch NAMFISA reports
  const { 
    data: reports = [], 
    isLoading: isLoadingReports, 
    error: reportsError,
    refetch: refetchReports
  } = useNamfisaReports();
  
  // Update NAMFISA compliance mutation
  const updateComplianceMutation = useUpdateNamfisaCompliance();
  
  // Submit NAMFISA report mutation
  const submitReportMutation = useSubmitNamfisaReport();
  
  // Setup form with existing compliance values
  const form = useForm<ComplianceFormValues>({
    resolver: zodResolver(complianceFormSchema),
    defaultValues: {
      license_number: "",
      license_type: "",
      license_status: "active",
      application_date: "",
      approval_date: "",
      expiry_date: "",
      renewal_due_date: "",
      compliance_officer_name: "",
      compliance_officer_email: "",
      compliance_officer_phone: "",
      aml_compliance_status: "compliant",
      kyc_compliance_status: "compliant",
      data_protection_status: "compliant",
      monthly_reporting_enabled: true,
      quarterly_reporting_enabled: true,
      annual_reporting_enabled: true,
    },
    values: complianceStatus ? {
      license_number: complianceStatus.license_number || "",
      license_type: complianceStatus.license_type || "",
      license_status: complianceStatus.license_status || "active",
      application_date: complianceStatus.application_date || "",
      approval_date: complianceStatus.approval_date || "",
      expiry_date: complianceStatus.expiry_date || "",
      renewal_due_date: complianceStatus.renewal_due_date || "",
      compliance_officer_name: complianceStatus.compliance_officer_name || "",
      compliance_officer_email: complianceStatus.compliance_officer_email || "",
      compliance_officer_phone: complianceStatus.compliance_officer_phone || "",
      aml_compliance_status: complianceStatus.aml_compliance_status || "compliant",
      kyc_compliance_status: complianceStatus.kyc_compliance_status || "compliant",
      data_protection_status: complianceStatus.data_protection_status || "compliant",
      monthly_reporting_enabled: complianceStatus.monthly_reporting_enabled || true,
      quarterly_reporting_enabled: complianceStatus.quarterly_reporting_enabled || true,
      annual_reporting_enabled: complianceStatus.annual_reporting_enabled || true,
    } : undefined,
  });
  
  // Handle form submission
  const onSubmit = async (values: ComplianceFormValues) => {
    updateComplianceMutation.mutate(values, {
      onSuccess: () => {
        toast({
          title: "Compliance Updated",
          description: "NAMFISA compliance information has been updated successfully.",
        });
      },
      onError: (error) => {
        toast({
          title: "Update Error",
          description: `Failed to update compliance information: ${(error as Error).message}`,
          variant: "destructive",
        });
      }
    });
  };
  
  // Handle report submission
  const handleSubmitReport = (reportId: string) => {
    submitReportMutation.mutate(reportId, {
      onSuccess: () => {
        toast({
          title: "Report Submitted",
          description: "NAMFISA report has been submitted successfully.",
        });
        refetchReports();
      },
      onError: (error) => {
        toast({
          title: "Submission Error",
          description: `Failed to submit report: ${(error as Error).message}`,
          variant: "destructive",
        });
      }
    });
  };
  
  // Get status badge for report
  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "submitted":
        return (
          <Badge className="bg-green-100 text-green-800">
            <Check className="h-3 w-3 mr-1" />
            Submitted
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Clock className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
      case "overdue":
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertCircle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      case "draft":
        return (
          <Badge className="bg-amber-100 text-amber-800">
            <FileText className="h-3 w-3 mr-1" />
            Draft
          </Badge>
        );
      default:
        return (
          <Badge>
            {status || "Unknown"}
          </Badge>
        );
    }
  };
  
  if (complianceError || reportsError) {
    return (
      <div role="alert" className="alert alert-error">
        <span>Error: {(complianceError || (reportsError as Error)).message}</span>
        <Button variant="outline" className="ml-auto" onClick={() => refetchReports()}>
          Retry
        </Button>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">NAMFISA Compliance</h1>
          <p className="text-muted-foreground">Manage regulatory compliance and reporting</p>
        </div>
        <Button 
          variant="outline"
          onClick={() => refetchReports()}
          disabled={isLoadingReports}
        >
          {isLoadingReports ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>
      
      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <CardShell>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold">NAMFISA Reports</h2>
                  <p className="text-sm text-muted-foreground">View and manage regulatory reports</p>
                </div>
                {isLoadingReports ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : reports.length === 0 ? (
                  <div role="alert" className="alert alert-info">
                    <span>No reports found.</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Report Type</TableHead>
                        <TableHead>Period</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Submission Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell className="font-medium">{report.report_type}</TableCell>
                          <TableCell>{report.reporting_period}</TableCell>
                          <TableCell>{report.due_date ? new Date(report.due_date).toLocaleDateString() : "N/A"}</TableCell>
                          <TableCell>
                            {report.submission_date 
                              ? new Date(report.submission_date).toLocaleDateString() 
                              : "Not submitted"}
                          </TableCell>
                          <TableCell>{getStatusBadge(report.status)}</TableCell>
                          <TableCell>
                            {report.status !== "submitted" && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleSubmitReport(report.id)}
                                disabled={submitReportMutation.isPending}
                              >
                                {submitReportMutation.isPending && selectedReportId === report.id ? (
                                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                ) : (
                                  <Upload className="h-4 w-4 mr-1" />
                                )}
                                Submit
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardShell>
            </div>
            <div className="xl:col-span-4 space-y-4">
              <CardShell>
                <div className="text-sm font-medium mb-2">Monthly Reports</div>
                <div className="text-2xl font-bold">
                  {reports.filter(r => r.report_type === "monthly").length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {reports.filter(r => r.report_type === "monthly" && r.status === "submitted").length} submitted
                </div>
              </CardShell>
              <CardShell>
                <div className="text-sm font-medium mb-2">Quarterly Reports</div>
                <div className="text-2xl font-bold">
                  {reports.filter(r => r.report_type === "quarterly").length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {reports.filter(r => r.report_type === "quarterly" && r.status === "submitted").length} submitted
                </div>
              </CardShell>
              <CardShell>
                <div className="text-sm font-medium mb-2">Annual Reports</div>
                <div className="text-2xl font-bold">
                  {reports.filter(r => r.report_type === "annual").length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {reports.filter(r => r.report_type === "annual" && r.status === "submitted").length} submitted
                </div>
              </CardShell>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="compliance">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <CardShell>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold">Compliance Settings</h2>
                  <p className="text-sm text-muted-foreground">Manage NAMFISA compliance information</p>
                </div>
                {isLoadingCompliance ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">License Information</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="license_number"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>License Number</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="license_type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>License Type</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="">Select license type</option>
                                  <option value="microlending">Microlending</option>
                                  <option value="financial_advisory">Financial Advisory</option>
                                  <option value="credit_provider">Credit Provider</option>
                                  <option value="sandbox">Regulatory Sandbox</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="license_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>License Status</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="active">Active</option>
                                  <option value="pending">Pending</option>
                                  <option value="suspended">Suspended</option>
                                  <option value="revoked">Revoked</option>
                                  <option value="expired">Expired</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="application_date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Application Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="approval_date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Approval Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="expiry_date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Expiry Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="renewal_due_date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Renewal Due Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-medium">Compliance Officer</h3>
                      
                      <FormField
                        control={form.control}
                        name="compliance_officer_name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="compliance_officer_email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="compliance_officer_phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-medium">Compliance Status</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="aml_compliance_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>AML Status</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="compliant">Compliant</option>
                                  <option value="non_compliant">Non-Compliant</option>
                                  <option value="pending_review">Pending Review</option>
                                  <option value="remediation">Remediation</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="kyc_compliance_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>KYC Status</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="compliant">Compliant</option>
                                  <option value="non_compliant">Non-Compliant</option>
                                  <option value="pending_review">Pending Review</option>
                                  <option value="remediation">Remediation</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="data_protection_status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Data Protection Status</FormLabel>
                              <FormControl>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="compliant">Compliant</option>
                                  <option value="non_compliant">Non-Compliant</option>
                                  <option value="pending_review">Pending Review</option>
                                  <option value="remediation">Remediation</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="text-lg font-medium">Reporting Settings</h3>
                      
                      <FormField
                        control={form.control}
                        name="monthly_reporting_enabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Monthly Reporting</FormLabel>
                              <FormDescription>
                                Enable monthly NAMFISA reporting
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="quarterly_reporting_enabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Quarterly Reporting</FormLabel>
                              <FormDescription>
                                Enable quarterly NAMFISA reporting
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="annual_reporting_enabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Annual Reporting</FormLabel>
                              <FormDescription>
                                Enable annual NAMFISA reporting
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                        <Button 
                          type="submit" 
                          disabled={updateComplianceMutation.isPending}
                        >
                          {updateComplianceMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Save Compliance Settings
                        </Button>
                      </form>
                    </Form>
                  )}
              </CardShell>
            </div>
            <div className="xl:col-span-4">
              <CardShell>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Compliance Tips</h3>
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    <li>Keep license details up to date before expiry.</li>
                    <li>Enable monthly and quarterly reporting where applicable.</li>
                    <li>Review AML/KYC statuses weekly.</li>
                  </ul>
                </div>
              </CardShell>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NamfisaCompliance;