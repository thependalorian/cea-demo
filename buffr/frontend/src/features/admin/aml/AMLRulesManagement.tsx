/**
 * AML Rules Management Component
 * 
 * Provides a complete CRUD interface for AML monitoring rules
 * Replaces placeholder implementation with real Supabase integration
 */

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Database, Tables, TablesInsert, TablesUpdate } from '@/lib/supabase/database.types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  AlertTriangle,
  Shield,
  Target,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';

// Types
type AMLRule = Tables<'aml_monitoring_rules'>;
type AMLRuleInsert = TablesInsert<'aml_monitoring_rules'>;
type AMLRuleUpdate = TablesUpdate<'aml_monitoring_rules'>;

interface RuleFormData {
  rule_name: string;
  description: string;
  rule_type: string;
  threshold_value: number;
  risk_weight: number;
  is_active: boolean;
}

// Rule types configuration
const RULE_TYPES = [
  { value: 'amount_threshold', label: 'Amount Threshold', icon: Target },
  { value: 'frequency_check', label: 'Frequency Check', icon: AlertTriangle },
  { value: 'velocity_check', label: 'Velocity Check', icon: Shield },
  { value: 'pattern_analysis', label: 'Pattern Analysis', icon: Settings }
];

export const AMLRulesManagement = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AMLRule | null>(null);
  const [formData, setFormData] = useState<RuleFormData>({
    rule_name: '',
    description: '',
    rule_type: '',
    threshold_value: 0,
    risk_weight: 1,
    is_active: true
  });

  const queryClient = useQueryClient();

  // Fetch rules
  const { data: rules, isLoading, error } = useQuery({
    queryKey: ['aml-rules'],
    queryFn: async (): Promise<AMLRule[]> => {
      const { data, error } = await supabase
        .from('aml_monitoring_rules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    }
  });

  // Create rule mutation
  const createRuleMutation = useMutation({
    mutationFn: async (ruleData: AMLRuleInsert) => {
      const { data, error } = await supabase
        .from('aml_monitoring_rules')
        .insert(ruleData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aml-rules'] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast.success('AML rule created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create rule: ${error.message}`);
    }
  });

  // Update rule mutation
  const updateRuleMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: AMLRuleUpdate }) => {
      const { data, error } = await supabase
        .from('aml_monitoring_rules')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aml-rules'] });
      setEditingRule(null);
      resetForm();
      toast.success('AML rule updated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to update rule: ${error.message}`);
    }
  });

  // Delete rule mutation
  const deleteRuleMutation = useMutation({
    mutationFn: async (ruleId: string) => {
      const { error } = await supabase
        .from('aml_monitoring_rules')
        .delete()
        .eq('id', ruleId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aml-rules'] });
      toast.success('AML rule deleted successfully');
    },
    onError: (error) => {
      toast.error(`Failed to delete rule: ${error.message}`);
    }
  });

  // Toggle rule status mutation
  const toggleRuleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { data, error } = await supabase
        .from('aml_monitoring_rules')
        .update({ is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['aml-rules'] });
      toast.success(`Rule ${data.is_active ? 'activated' : 'deactivated'} successfully`);
    },
    onError: (error) => {
      toast.error(`Failed to toggle rule: ${error.message}`);
    }
  });

  const resetForm = () => {
    setFormData({
      rule_name: '',
      description: '',
      rule_type: '',
      threshold_value: 0,
      risk_weight: 1,
      is_active: true
    });
  };

  const handleEdit = (rule: AMLRule) => {
    setEditingRule(rule);
    setFormData({
      rule_name: rule.rule_name,
      description: rule.description || '',
      rule_type: rule.rule_type,
      threshold_value: rule.threshold_value || 0,
      risk_weight: rule.risk_weight || 1,
      is_active: rule.is_active
    });
  };

  const handleSubmit = () => {
    if (!formData.rule_name.trim() || !formData.rule_type) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingRule) {
      updateRuleMutation.mutate({
        id: editingRule.id,
        updates: {
          ...formData,
          updated_at: new Date().toISOString()
        }
      });
    } else {
      createRuleMutation.mutate({
        ...formData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  };

  const handleDelete = (ruleId: string) => {
    if (window.confirm('Are you sure you want to delete this rule?')) {
      deleteRuleMutation.mutate(ruleId);
    }
  };

  const getRuleTypeIcon = (ruleType: string) => {
    const type = RULE_TYPES.find(t => t.value === ruleType);
    return type ? type.icon : Settings;
  };

  const getRuleTypeLabel = (ruleType: string) => {
    const type = RULE_TYPES.find(t => t.value === ruleType);
    return type ? type.label : ruleType;
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading AML rules: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">AML Monitoring Rules</h3>
          <p className="text-sm text-gray-600">Configure automated transaction monitoring thresholds</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New AML Rule</DialogTitle>
              <DialogDescription>
                Configure a new automated monitoring rule for transactions
              </DialogDescription>
            </DialogHeader>
            <RuleForm 
              formData={formData} 
              setFormData={setFormData} 
              isSubmitting={createRuleMutation.isPending}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={createRuleMutation.isPending}>
                {createRuleMutation.isPending ? 'Creating...' : 'Create Rule'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Rules List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 w-1/3 bg-gray-300 rounded"></div>
                  <div className="h-3 w-2/3 bg-gray-300 rounded"></div>
                  <div className="h-3 w-1/2 bg-gray-300 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : rules && rules.length > 0 ? (
        <div className="space-y-4">
          {rules.map((rule) => {
            const IconComponent = getRuleTypeIcon(rule.rule_type);
            return (
              <Card key={rule.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <IconComponent className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold">{rule.rule_name}</h4>
                          <Badge variant={rule.is_active ? "default" : "secondary"}>
                            {rule.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{rule.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Type: {getRuleTypeLabel(rule.rule_type)}</span>
                          <span>Threshold: {rule.threshold_value}</span>
                          <span>Risk Weight: {rule.risk_weight}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={rule.is_active}
                        onCheckedChange={(checked) => 
                          toggleRuleMutation.mutate({ id: rule.id, is_active: checked })
                        }
                        disabled={toggleRuleMutation.isPending}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(rule)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(rule.id)}
                        disabled={deleteRuleMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No AML Rules Configured</h3>
            <p className="text-gray-600 mb-4">Get started by creating your first monitoring rule</p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Rule
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      {editingRule && (
        <Dialog open={!!editingRule} onOpenChange={() => setEditingRule(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit AML Rule</DialogTitle>
              <DialogDescription>
                Modify the monitoring rule configuration
              </DialogDescription>
            </DialogHeader>
            <RuleForm 
              formData={formData} 
              setFormData={setFormData} 
              isSubmitting={updateRuleMutation.isPending}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingRule(null)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={updateRuleMutation.isPending}>
                {updateRuleMutation.isPending ? 'Updating...' : 'Update Rule'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Rule Form Component
interface RuleFormProps {
  formData: RuleFormData;
  setFormData: (data: RuleFormData) => void;
  isSubmitting: boolean;
}

const RuleForm: React.FC<RuleFormProps> = ({ formData, setFormData, isSubmitting }) => {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="rule_name">Rule Name *</Label>
        <Input
          id="rule_name"
          value={formData.rule_name}
          onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
          placeholder="e.g., High Value Transaction Alert"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Brief description of the rule"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <Label htmlFor="rule_type">Rule Type *</Label>
        <Select 
          value={formData.rule_type} 
          onValueChange={(value) => setFormData({ ...formData, rule_type: value })}
          disabled={isSubmitting}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select rule type" />
          </SelectTrigger>
          <SelectContent>
            {RULE_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="threshold_value">Threshold Value</Label>
          <Input
            id="threshold_value"
            type="number"
            value={formData.threshold_value}
            onChange={(e) => setFormData({ ...formData, threshold_value: Number(e.target.value) })}
            placeholder="0"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <Label htmlFor="risk_weight">Risk Weight</Label>
          <Input
            id="risk_weight"
            type="number"
            min="1"
            max="10"
            value={formData.risk_weight}
            onChange={(e) => setFormData({ ...formData, risk_weight: Number(e.target.value) })}
            placeholder="1"
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
          disabled={isSubmitting}
        />
        <Label htmlFor="is_active">Active Rule</Label>
      </div>
    </div>
  );
};

export default AMLRulesManagement;