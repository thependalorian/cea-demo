import React from 'react';
import { TrendingUp, Clock, Building, Star, Users, Shield, CreditCard, CheckCircle } from 'lucide-react';

export const Stats: React.FC = () => (
  <div className="bg-white py-16">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">
          Trusted by Namibian Workers
        </h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Join thousands of satisfied customers who trust Buffr for their financial needs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Approval Rate */}
        <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-green-600 rounded-lg mb-4">
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-bold text-green-900 mb-2">92%</div>
          <div className="text-sm font-medium text-green-800 mb-1">Approval Rate</div>
          <div className="text-xs text-green-600">Past 30 days</div>
        </div>

        {/* Decision Time */}
        <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-lg mb-4">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-bold text-blue-900 mb-2">2min</div>
          <div className="text-sm font-medium text-blue-800 mb-1">Avg. Decision Time</div>
          <div className="text-xs text-blue-600">Instant pre-approval</div>
        </div>

        {/* Partner Employers */}
        <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-600 rounded-lg mb-4">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-bold text-purple-900 mb-2">150+</div>
          <div className="text-sm font-medium text-purple-800 mb-1">Partner Employers</div>
          <div className="text-xs text-purple-600">Nationwide coverage</div>
        </div>

        {/* Customer Rating */}
        <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border border-yellow-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-600 rounded-lg mb-4">
            <Star className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-bold text-yellow-900 mb-2">4.8★</div>
          <div className="text-sm font-medium text-yellow-800 mb-1">Customer Rating</div>
          <div className="text-xs text-yellow-600">From verified reviews</div>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {/* Total Disbursed */}
        <div className="text-center p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-600 rounded-lg mb-4">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-2">N$12M+</div>
          <div className="text-sm font-medium text-slate-700 mb-1">Total Disbursed</div>
          <div className="text-xs text-slate-600">Since launch</div>
        </div>

        {/* Active Customers */}
        <div className="text-center p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl border border-indigo-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-lg mb-4">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="text-2xl font-bold text-indigo-900 mb-2">2,500+</div>
          <div className="text-sm font-medium text-indigo-800 mb-1">Active Customers</div>
          <div className="text-xs text-indigo-600">Growing daily</div>
        </div>

        {/* NAMFISA Licensed */}
        <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-600 rounded-lg mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="text-2xl font-bold text-emerald-900 mb-2">100%</div>
          <div className="text-sm font-medium text-emerald-800 mb-1">NAMFISA Compliant</div>
          <div className="text-xs text-emerald-600">Fully regulated</div>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="mt-16 text-center">
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Why Namibians Trust Buffr</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
            <Shield className="w-8 h-8 text-blue-600 flex-shrink-0" />
            <div className="text-left">
              <div className="font-medium text-slate-900">NAMFISA Licensed</div>
              <div className="text-sm text-slate-600">Fully regulated microlender</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
            <CreditCard className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div className="text-left">
              <div className="font-medium text-slate-900">Transparent Pricing</div>
              <div className="text-sm text-slate-600">15% interest, no hidden fees</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
            <CheckCircle className="w-8 h-8 text-purple-600 flex-shrink-0" />
            <div className="text-left">
              <div className="font-medium text-slate-900">Secure Processing</div>
              <div className="text-sm text-slate-600">Bank-level security standards</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default Stats;


