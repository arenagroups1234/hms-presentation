'use client';

import React, { useState } from 'react';
import { Building2, CheckCircle2, Plus, X, Edit2, Trash2, ChevronDown } from 'lucide-react';
import { Button } from '../ui/button';

// --- Types ---
export interface Plan {
  id: string;
  name: string;
  price: number;
  yearlyPrice: number;
  hotels: number;
  features: string[];
  popular?: boolean;
  description?: string;
}

interface PlanManagementProps {
  plans: Plan[];
  onSave: (plans: Plan[]) => void;
}

// --- Components ---

const PlanCard = ({ plan, onEdit, onDelete }: { plan: Plan; onEdit: (p: Plan) => void; onDelete: (id: string) => void }) => (
  <div className={`relative rounded-xl border-2 p-5 transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg ${
    plan.popular 
      ? 'border-orange-500 bg-orange-50/30 dark:bg-orange-500/10 dark:border-orange-500' 
      : 'border-gray-200 bg-white dark:bg-slate-800/50 dark:border-slate-800'
  }`}>
    {plan.popular && (
      <span className="absolute -top-3 left-4 bg-orange-500 text-white text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase shadow-lg shadow-orange-500/20">
        Most Popular
      </span>
    )}
    
    <div className="flex items-center justify-between mb-4">
      <h4 className="font-black text-gray-900 dark:text-white text-lg tracking-tight">{plan.name}</h4>
      <div className="flex items-center gap-1">
        <button onClick={() => onEdit(plan)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors group">
          <Edit2 className="w-4 h-4 text-gray-400 dark:text-slate-500 group-hover:text-indigo-500 transition-colors" />
        </button>
        <button onClick={() => onDelete(plan.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors group">
          <Trash2 className="w-4 h-4 text-gray-400 dark:text-slate-500 group-hover:text-red-500 transition-colors" />
        </button>
      </div>
    </div>
    
    <div className="mb-6">
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-black text-gray-900 dark:text-white">₹{plan.price.toLocaleString()}</span>
        <span className="text-sm text-gray-500 dark:text-slate-400 font-medium">/month</span>
      </div>
      <p className="text-xs text-gray-400 dark:text-slate-500 font-medium mt-1 uppercase tracking-wider">or ₹{plan.yearlyPrice.toLocaleString()} / year</p>
    </div>
    
    <div className="flex items-center gap-2 mb-6 p-3 rounded-xl bg-gray-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800">
      <div className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
        <Building2 className="w-4 h-4 text-orange-500" />
      </div>
      <span className="font-bold text-gray-700 dark:text-slate-300 text-sm">{plan.hotels} hotels included</span>
    </div>
    
    <ul className="space-y-3 mb-2">
      {plan.features.map((f, i) => (
        <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-slate-400">
          <div className="mt-1 p-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10">
            <CheckCircle2 className="w-3.5 h-3.4 text-emerald-500 shrink-0" />
          </div>
          <span className="font-medium leading-tight">{f}</span>
        </li>
      ))}
    </ul>
  </div>
);

const PlanForm = ({ plan, onSave, onCancel }: { plan?: Plan; onSave: (p: Plan) => void; onCancel: () => void }) => {
  const [formData, setFormData] = useState<Plan>(plan || {
    id: Date.now().toString(),
    name: '',
    price: 0,
    yearlyPrice: 0,
    hotels: 0,
    features: [''],
    popular: false,
    description: ''
  });

  const [featureInput, setFeatureInput] = useState('');

  const handleAddFeature = () => {
    if (featureInput.trim()) {
      setFormData({ ...formData, features: [...formData.features, featureInput.trim()] });
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFormData({ ...formData, features: formData.features.filter((_, i) => i !== idx) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, features: formData.features.filter(f => f.trim() !== '') });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{plan ? 'Edit Plan' : 'Add New Plan'}</h3>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
            <X className="w-5 h-5 text-gray-500 dark:text-gray-100" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Plan Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="e.g., Growth"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Monthly Price (₹)</label>
              <input
                type="number"
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="4999"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Yearly Price (₹)</label>
              <input
                type="number"
                value={formData.yearlyPrice || ''}
                onChange={(e) => setFormData({ ...formData, yearlyPrice: Number(e.target.value) })}
                className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="49990"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
              rows={2}
              placeholder="Short description of this plan..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="popular"
              checked={formData.popular}
              onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
              className="w-4 h-4 text-orange-500 rounded border-gray-300 dark:border-slate-700 dark:bg-slate-800 focus:ring-orange-500"
            />
            <label htmlFor="popular" className="text-sm font-medium text-gray-700 dark:text-slate-300 cursor-pointer">Mark as Most Popular</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">Features</label>
            <div className="space-y-2 mb-3">
              {formData.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex-1 text-sm text-gray-600 dark:text-slate-300 bg-gray-50 dark:bg-slate-800/50 px-3 py-2 rounded-lg">{feature}</span>
                  <button 
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="p-1 hover:bg-red-50 dark:hover:bg-red-500/10 rounded text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                className="flex-1 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Add a feature (e.g., Up to 50 rooms)"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 font-medium transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t dark:border-slate-700">
            <button
              type="submit"
              className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-bold hover:bg-orange-600 transition-all active:scale-95 shadow-lg shadow-orange-500/20"
            >
              {plan ? 'Save Changes' : 'Create Plan'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 py-2.5 rounded-lg font-bold hover:bg-gray-50 dark:hover:bg-slate-800 transition-all active:scale-95"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main Export ---
export default function PlanManagement({ plans: initialPlans, onSave }: PlanManagementProps) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSave = (plan: Plan) => {
    let updatedPlans;
    if (editingPlan) {
      updatedPlans = plans.map(p => p.id === plan.id ? plan : p);
    } else {
      updatedPlans = [...plans, plan];
    }
    setPlans(updatedPlans);
    onSave(updatedPlans);
    setEditingPlan(null);
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this plan?')) {
      const updated = plans.filter(p => p.id !== id);
      setPlans(updated);
      onSave(updated);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
            Subscription Plans
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">Manage pricing tiers, room limits, and platform features.</p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 px-6 rounded-xl shadow-lg shadow-orange-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add New Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <PlanCard 
            key={plan.id} 
            plan={plan} 
            onEdit={setEditingPlan}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {(showAddForm || editingPlan) && (
        <PlanForm 
          plan={editingPlan || undefined}
          onSave={handleSave}
          onCancel={() => {
            setShowAddForm(false);
            setEditingPlan(null);
          }}
        />
      )}
    </div>
  );
}