/**
 * Admin Fee Configuration Component
 * Purpose: Allows admins to configure loan fees and rates
 * Location: /components/AdminFeeConfig.tsx
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { BuffrButton } from './ui/buffr-button';
import { BuffrCard, BuffrCardContent } from './ui/buffr-card';

interface FeeConfiguration {
  id: string;
  config_name: string;
  config_value: number;
  description: string;
  is_active: boolean;
  category_id?: string;
}

const AdminFeeConfig: React.FC = () => {
  const { session } = useAuth();
  const [feeConfigs, setFeeConfigs] = useState<FeeConfiguration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [editingFee, setEditingFee] = useState<FeeConfiguration | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchFeeConfigurations = useCallback(async () => {
    if (!session?.access_token) {
      setError('Please log in as admin');
      return;
    }

    try {
      const response = await fetch('/api/admin/fee-configurations', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch fee configurations');
      }

      const data = await response.json();
      setFeeConfigs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch configurations');
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    void fetchFeeConfigurations();
  }, [fetchFeeConfigurations]);

  const handleUpdateFee = async (fee: FeeConfiguration) => {
    if (!session?.access_token) {
      setError('Please log in as admin');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/admin/fee-configurations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          config_name: fee.config_name,
          config_value: fee.config_value,
          description: fee.description,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update fee configuration');
      }

      // Refresh the list
      await fetchFeeConfigurations();
      setEditingFee(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update configuration');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(2)}%`;
  };

  const getFeeDisplayValue = (fee: FeeConfiguration): string => {
    if (fee.config_name.includes('rate') || fee.config_name.includes('levy')) {
      return formatPercentage(fee.config_value);
    }
    return formatCurrency(fee.config_value);
  };

  const getFeeCategory = (configName: string): string => {
    if (['interest_rate', 'collection_fee', 'admin_fee'].includes(configName)) {
      return 'BUFFR FEES';
    }
    if (['namfisa_levy', 'stamp_duty'].includes(configName)) {
      return 'REGULATORY FEES';
    }
    if (['max_loan_amount', 'min_loan_amount', 'max_loan_term'].includes(configName)) {
      return 'LOAN LIMITS';
    }
    return 'OTHER';
  };

  const groupedFees = feeConfigs.reduce((groups, fee) => {
    const category = getFeeCategory(fee.config_name);
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(fee);
    return groups;
  }, {} as Record<string, FeeConfiguration[]>);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center">
          <div className="buffr-loading h-12 w-12 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading fee configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight mb-2">
          Admin Fee Configuration
        </h2>
        <p className="text-muted-foreground">
          Configure loan fees and rates for Buffr Lend
        </p>
      </div>

      {error && (
        <div className="mb-6 buffr-error p-4 rounded-lg">
          <p>{error}</p>
        </div>
      )}

      <div className="space-y-8">
        {Object.entries(groupedFees).map(([category, fees]) => (
          <BuffrCard key={category} variant="financial" className="p-6">
            <h3 className="text-xl font-semibold mb-4 border-b border-border pb-2">
              {category}
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {fees.map((fee) => (
                <BuffrCard key={fee.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium capitalize">
                      {fee.config_name.replace(/_/g, ' ')}
                    </h4>
                    <BuffrButton
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingFee(editingFee?.id === fee.id ? null : fee)}
                      className="text-primary hover:text-primary/80"
                    >
                      {editingFee?.id === fee.id ? 'Cancel' : 'Edit'}
                    </BuffrButton>
                  </div>
                  
                  {editingFee?.id === fee.id ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Value
                        </label>
                        <input
                          type="number"
                          value={editingFee.config_value}
                          onChange={(e) => setEditingFee({
                            ...editingFee,
                            config_value: parseFloat(e.target.value) || 0
                          })}
                          step={fee.config_name.includes('rate') || fee.config_name.includes('levy') ? 0.01 : 1}
                          className="buffr-input w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Description
                        </label>
                        <input
                          type="text"
                          value={editingFee.description}
                          onChange={(e) => setEditingFee({
                            ...editingFee,
                            description: e.target.value
                          })}
                          className="buffr-input w-full"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <BuffrButton
                          onClick={() => handleUpdateFee(editingFee)}
                          disabled={saving}
                          loading={saving}
                          className="flex-1"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </BuffrButton>
                        <BuffrButton
                          variant="outline"
                          onClick={() => setEditingFee(null)}
                          className="flex-1"
                        >
                          Cancel
                        </BuffrButton>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-2xl font-bold text-primary">
                        {getFeeDisplayValue(fee)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {fee.description}
                      </p>
                      <div className="flex items-center mt-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          fee.is_active 
                            ? 'bg-success/10 text-success' 
                            : 'bg-destructive/10 text-destructive'
                        }`}>
                          {fee.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  )}
                </BuffrCard>
              ))}
            </div>
          </BuffrCard>
        ))}
      </div>

      {/* Summary Section */}
      <BuffrCard variant="financial" className="mt-8 p-6">
        <h3 className="text-lg font-semibold text-primary mb-4">
          Fee Configuration Summary
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-2">Buffr Revenue Streams</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Interest Rate: 15% (one-time on loan amount)</li>
              <li>• Collection Fee: N$ 15 (per application)</li>
              <li>• Admin Fee: N$ 100 (per application)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">User Costs</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• NAMFISA Levy: 1% of loan amount</li>
              <li>• Stamp Duty: N$ 5 (fixed)</li>
              <li>• RealPay Fees: Processing + Transaction + Monthly</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> All fees are configurable through this admin panel. 
            Changes take effect immediately for new loan applications. 
            Existing applications retain their original fee structure.
          </p>
        </div>
      </BuffrCard>
    </div>
  );
};

export default AdminFeeConfig;
