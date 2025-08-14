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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRealPayConfig, useRealPayTransactions, useUpdateRealPayConfig } from "@/services/realpay";
import { Loader2, RefreshCw, Check, AlertCircle, Clock, DollarSign, ArrowUpRight, Search } from "lucide-react";
import CardShell from "@/components/layout/CardShell";

// Form schema for RealPay configuration
const configFormSchema = z.object({
  api_key: z.string().min(1, "API Key is required"),
  api_url: z.string().url("Must be a valid URL"),
  merchant_id: z.string().min(1, "Merchant ID is required"),
  webhook_secret: z.string().min(1, "Webhook Secret is required"),
  timeout_seconds: z.coerce.number().int().positive("Must be a positive integer"),
});

type ConfigFormValues = z.infer<typeof configFormSchema>;

export const RealPayIntegration = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [transactionFilters, setTransactionFilters] = useState({
    status: "",
    transaction_type: "",
  });
  
  // Fetch RealPay configuration
  const { 
    data: config, 
    isLoading: isLoadingConfig, 
    error: configError 
  } = useRealPayConfig();
  
  // Fetch RealPay transactions
  const { 
    data: transactions = [], 
    isLoading: isLoadingTransactions, 
    error: transactionsError,
    refetch: refetchTransactions
  } = useRealPayTransactions(transactionFilters);
  
  // Update RealPay configuration mutation
  const updateConfigMutation = useUpdateRealPayConfig();
  
  // Setup form with existing config values
  const form = useForm<ConfigFormValues>({
    resolver: zodResolver(configFormSchema),
    defaultValues: {
      api_key: "",
      api_url: "",
      merchant_id: "",
      webhook_secret: "",
      timeout_seconds: 30,
    },
    values: {
      api_key: config?.realpay_api_key || "",
      api_url: config?.realpay_api_url || "",
      merchant_id: config?.realpay_merchant_id || "",
      webhook_secret: config?.realpay_webhook_secret || "",
      timeout_seconds: config?.realpay_timeout_seconds || 30,
    },
  });
  
  // Handle form submission
  const onSubmit = async (values: ConfigFormValues) => {
    // Update each config value individually
    try {
      await updateConfigMutation.mutateAsync({ key: "realpay_api_key", value: values.api_key });
      await updateConfigMutation.mutateAsync({ key: "realpay_api_url", value: values.api_url });
      await updateConfigMutation.mutateAsync({ key: "realpay_merchant_id", value: values.merchant_id });
      await updateConfigMutation.mutateAsync({ key: "realpay_webhook_secret", value: values.webhook_secret });
      await updateConfigMutation.mutateAsync({ key: "realpay_timeout_seconds", value: values.timeout_seconds });
      
      toast({
        title: "Configuration Updated",
        description: "RealPay configuration has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Update Error",
        description: `Failed to update configuration: ${(error as Error).message}`,
        variant: "destructive",
      });
    }
  };
  
  // Filter transactions based on search term
  const filteredTransactions = transactions.filter(tx => 
    tx.buffr_reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.realpay_transaction_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.recipient_account_holder?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Get status badge for transaction
  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800">
            <Check className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Clock className="h-3 w-3 mr-1" />
            Processing
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-100 text-amber-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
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
  
  if (configError || transactionsError) {
    return (
      <div className="p-4 bg-red-50 text-red-800 rounded-md">
        <p>Error: {(configError || transactionsError as Error).message}</p>
        <Button 
          variant="outline" 
          className="mt-2"
          onClick={() => refetchTransactions()}
        >
          Retry
        </Button>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">RealPay Integration</h1>
          <p className="text-muted-foreground">Manage RealPay configuration and transactions</p>
        </div>
        <Button 
          variant="outline"
          onClick={() => refetchTransactions()}
          disabled={isLoadingTransactions}
        >
          {isLoadingTransactions ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>
      
      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
        </TabsList>
        
        <TabsContent value="transactions" className="space-y-6">
          <CardShell>
            <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-semibold">Transaction History</h2>
                <p className="text-sm text-muted-foreground">View and manage RealPay transactions</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            {isLoadingTransactions ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div role="alert" className="alert alert-info">
                <span>No transactions found.</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-medium">{tx.buffr_reference}</TableCell>
                      <TableCell>{tx.transaction_type}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1 text-muted-foreground" />
                          NAD {tx.amount.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>{tx.recipient_account_holder || "N/A"}</TableCell>
                      <TableCell>{tx.created_at ? new Date(tx.created_at).toLocaleString() : "Unknown"}</TableCell>
                      <TableCell>{getStatusBadge(tx.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardShell>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CardShell>
              <div className="text-sm font-medium">Total Transactions</div>
              <div className="text-2xl font-bold mt-2">{transactions.length}</div>
              <div className="flex items-center text-xs text-green-500 mt-1">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                <span>12% from last month</span>
              </div>
            </CardShell>
            
            <CardShell>
              <div className="text-sm font-medium">Total Volume</div>
              <div className="text-2xl font-bold mt-2">
                NAD {transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0).toLocaleString()}
              </div>
              <div className="flex items-center text-xs text-green-500 mt-1">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                <span>15% from last month</span>
              </div>
            </CardShell>
            
            <CardShell>
              <div className="text-sm font-medium">Success Rate</div>
              <div className="text-2xl font-bold mt-2">
                {transactions.length === 0 ? "0%" : 
                  `${Math.round(transactions.filter(tx => tx.status === "completed").length / transactions.length * 100)}%`}
              </div>
              <div className="flex items-center text-xs text-green-500 mt-1">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                <span>2% from last month</span>
              </div>
            </CardShell>
          </div>
        </TabsContent>
        
        <TabsContent value="configuration">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <CardShell>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold">RealPay Configuration</h2>
                  <p className="text-sm text-muted-foreground">Manage your RealPay integration settings</p>
                </div>
                {isLoadingConfig ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="api_key"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>API Key</FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Enter your RealPay API key" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Your RealPay API key for authentication
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="api_url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>API URL</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://api.realpay.com/v1" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            The base URL for RealPay API
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="merchant_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Merchant ID</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your RealPay merchant ID" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Your unique merchant identifier
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="webhook_secret"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Webhook Secret</FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Enter your webhook secret" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Secret key for webhook signature verification
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="timeout_seconds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Timeout (seconds)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Maximum time to wait for API responses
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                      <Button 
                        type="submit" 
                        disabled={updateConfigMutation.isPending}
                      >
                        {updateConfigMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Save Configuration
                      </Button>
                    </form>
                  </Form>
                )}
              </CardShell>
            </div>
            <div className="xl:col-span-4">
              <CardShell>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Operational Notes</h3>
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    <li>Keep webhook secret synced in environment variables.</li>
                    <li>Use a reasonable request timeout for network variability.</li>
                    <li>Refresh transaction list after configuration changes.</li>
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

export default RealPayIntegration;