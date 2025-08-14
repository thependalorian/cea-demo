import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Calendar, Percent, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
// Using a local UI type here to avoid tight coupling to DB types
// and to match the fields used in this component
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

type Rate = {
  id: string;
  rate_name: string;
  rate_type: string; // "interest" | "fee" | "levy"
  rate_value: number;
  rate_unit: string; // e.g. "percentage"
  effective_date: string;
  expiry_date: string | null;
  is_active: boolean;
};

// Form schema
const rateFormSchema = z.object({
  rate_name: z.string().min(1, "Rate name is required"),
  rate_type: z.string().min(1, "Rate type is required"),
  rate_value: z.coerce.number().positive("Rate value must be positive"),
  rate_unit: z.string().default("percentage"),
  effective_date: z.string().min(1, "Effective date is required"),
  expiry_date: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

type RateFormValues = z.infer<typeof rateFormSchema>;

export const RateManagement = () => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<Rate | null>(null);
  const queryClient = useQueryClient();
  
  // Use React Query to fetch rates
  const { data: rates = [], isLoading, error } = useRates();
  
  const form = useForm<RateFormValues>({
    resolver: zodResolver(rateFormSchema),
    defaultValues: {
      rate_name: "",
      rate_type: "interest",
      rate_value: 0,
      rate_unit: "percentage",
      effective_date: format(new Date(), "yyyy-MM-dd"),
      expiry_date: null,
      is_active: true,
    },
  });
  
  // Create rate mutation
  const createRateMutation = useMutation({
    mutationFn: async (values: RateFormValues) => {
      const { data, error } = await supabase
        .from('rates')
        .insert({
          ...values,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
        
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rates'] });
      toast({
        title: "Rate Created",
        description: "The rate has been created successfully.",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to create rate: ${(error as Error).message}`,
        variant: "destructive",
      });
    },
  });
  
  // Update rate mutation
  const updateRateMutation = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: RateFormValues }) => {
      const { data, error } = await supabase
        .from('rates')
        .update({
          ...values,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rates'] });
      toast({
        title: "Rate Updated",
        description: "The rate has been updated successfully.",
      });
      setIsDialogOpen(false);
      setEditingRate(null);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update rate: ${(error as Error).message}`,
        variant: "destructive",
      });
    },
  });
  
  // Toggle active status mutation
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { data, error } = await supabase
        .from('rates')
        .update({
          is_active: isActive,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rates'] });
      toast({
        title: data.is_active ? "Rate Activated" : "Rate Deactivated",
        description: `${data.rate_name} has been ${data.is_active ? 'activated' : 'deactivated'}.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update status: ${(error as Error).message}`,
        variant: "destructive",
      });
    },
  });
  
  const onSubmit = (values: RateFormValues) => {
    if (editingRate) {
      updateRateMutation.mutate({ id: editingRate.id, values });
    } else {
      createRateMutation.mutate(values);
    }
  };
  
  const handleEditRate = (rate: Rate) => {
    setEditingRate(rate);
    form.reset({
      rate_name: rate.rate_name,
      rate_type: rate.rate_type,
      rate_value: rate.rate_value,
      rate_unit: rate.rate_unit,
      effective_date: rate.effective_date,
      expiry_date: rate.expiry_date || undefined,
      is_active: rate.is_active,
    });
    setIsDialogOpen(true);
  };
  
  const handleToggleActive = (rateId: string, isActive: boolean) => {
    toggleActiveMutation.mutate({ id: rateId, isActive });
  };
  
  const getRateTypeColor = (type: string) => {
    switch (type) {
      case "interest":
        return "bg-blue-100 text-blue-800";
      case "fee":
        return "bg-purple-100 text-purple-800";
      case "levy":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  
  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-800 rounded-md">
        <p>Error loading rates: {(error as Error).message}</p>
        <Button 
          variant="outline" 
          className="mt-2"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['rates'] })}
        >
          Retry
        </Button>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Rate Management</h1>
          <p className="text-muted-foreground">Manage interest rates, fees, and levies</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingRate(null);
              form.reset({
                rate_name: "",
                rate_type: "interest",
                rate_value: 0,
                rate_unit: "percentage",
                effective_date: format(new Date(), "yyyy-MM-dd"),
                expiry_date: null,
                is_active: true,
              });
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Rate
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingRate ? "Edit Rate" : "Add New Rate"}</DialogTitle>
              <DialogDescription>
                {editingRate 
                  ? "Update the details for this rate." 
                  : "Create a new interest rate, fee, or levy."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="rate_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rate Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Standard Interest Rate" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="rate_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rate Type</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="interest">Interest Rate</option>
                            <option value="fee">Fee</option>
                            <option value="levy">Levy</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="rate_value"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rate Value (%)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="effective_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Effective Date</FormLabel>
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
                        <FormLabel>Expiry Date (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field} 
                            value={field.value || ""} 
                            onChange={(e) => field.onChange(e.target.value || null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Active Status</FormLabel>
                        <FormDescription>
                          Set whether this rate is currently active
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
                
                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={createRateMutation.isPending || updateRateMutation.isPending}
                  >
                    {(createRateMutation.isPending || updateRateMutation.isPending) && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {editingRate ? "Update Rate" : "Create Rate"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Rate Configuration</CardTitle>
            <CardDescription>
              Manage all rates, fees, and levies for loan products
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : rates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No rates configured yet.</p>
                <Button 
                  className="mt-4" 
                  onClick={() => {
                    setEditingRate(null);
                    setIsDialogOpen(true);
                  }}
                >
                  Add Your First Rate
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rates.map((rate) => (
                    <TableRow key={rate.id}>
                      <TableCell className="font-medium">{rate.rate_name}</TableCell>
                      <TableCell>
                        <Badge className={getRateTypeColor(rate.rate_type)}>
                          {rate.rate_type.charAt(0).toUpperCase() + rate.rate_type.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Percent className="h-4 w-4 mr-1 text-muted-foreground" />
                          {rate.rate_value.toFixed(2)}%
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                          {rate.effective_date}
                        </div>
                      </TableCell>
                      <TableCell>
                        {rate.expiry_date || "No expiry"}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={rate.is_active || false}
                          onCheckedChange={(checked) => handleToggleActive(rate.id, checked)}
                          disabled={toggleActiveMutation.isPending}
                        />
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleEditRate(rate)}
                          disabled={updateRateMutation.isPending}
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {rates.length} rates
            </p>
            <p className="text-sm text-muted-foreground">
              Last updated: {format(new Date(), "PPP")}
            </p>
          </CardFooter>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Guidelines & Tips</CardTitle>
            <CardDescription>Keep data consistent and compliant</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-sm space-y-2">
              <li>Use percentage values with two decimals for interest and levies.</li>
              <li>Set clear effective dates; expiry date is optional.</li>
              <li>Toggle status instead of deleting to preserve history.</li>
              <li>Document reasoning in commit messages when updating rates.</li>
            </ul>
            <div className="divider my-6" />
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Quick actions</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ['rates'] })}>
                  Refresh
                </Button>
                <Button size="sm" onClick={() => { setEditingRate(null); setIsDialogOpen(true); }}>
                  New Rate
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Custom hook to fetch rates
function useRates() {
  return useQuery({
    queryKey: ['rates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rates')
        .select('*')
        .order('rate_type')
        .order('rate_name');
      if (error) throw error;
      return (data || []) as unknown as Rate[];
    },
  });
}

export default RateManagement;