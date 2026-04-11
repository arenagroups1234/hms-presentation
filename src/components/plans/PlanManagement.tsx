'use client';

import React, { useState } from 'react';
import { Building2, CheckCircle2, Plus, X, Edit2, Trash2, ChevronDown } from 'lucide-react';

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
  <div className={`relative rounded-xl border-2 p-5 ${plan.popular ? 'border-orange-200 bg-orange-50/30' : 'border-gray-200 bg-white'}`}>
    {plan.popular && (
      <span className="absolute -top-3 left-4 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
        MOST POPULAR
      </span>
    )}
    
    <div className="flex items-center justify-between mb-3">
      <h4 className="font-bold text-gray-900">{plan.name}</h4>
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${plan.popular ? 'bg-orange-500' : 'bg-gray-400'}`} />
        <button onClick={() => onEdit(plan)} className="p-1 hover:bg-gray-100 rounded">
          <Edit2 className="w-4 h-4 text-gray-500" />
        </button>
        <button onClick={() => onDelete(plan.id)} className="p-1 hover:bg-red-50 rounded">
          <Trash2 className="w-4 h-4 text-red-500" />
        </button>
      </div>
    </div>
    
    <div className="mb-4">
      <span className="text-2xl font-bold text-gray-900">₹{plan.price.toLocaleString()}</span>
      <span className="text-sm text-gray-500">/month</span>
      <p className="text-xs text-gray-400 mt-1">or ₹{plan.yearlyPrice.toLocaleString()}/year</p>
    </div>
    
    <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
      <Building2 className="w-4 h-4" />
      <span className="font-medium">{plan.hotels} hotels</span>
    </div>
    
    <ul className="space-y-2 mb-4">
      {plan.features.map((f, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
          <span>{f}</span>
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
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">{plan ? 'Edit Plan' : 'Add New Plan'}</h3>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="e.g., Growth"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Price (₹)</label>
              <input
                type="number"
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="4999"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yearly Price (₹)</label>
              <input
                type="number"
                value={formData.yearlyPrice || ''}
                onChange={(e) => setFormData({ ...formData, yearlyPrice: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="49990"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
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
              className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
            />
            <label htmlFor="popular" className="text-sm font-medium text-gray-700">Mark as Most Popular</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Features</label>
            <div className="space-y-2 mb-3">
              {formData.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex-1 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">{feature}</span>
                  <button 
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="p-1 hover:bg-red-50 rounded text-red-500"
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
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                placeholder="Add a feature (e.g., Up to 50 rooms)"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              type="submit"
              className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              {plan ? 'Save Changes' : 'Create Plan'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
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
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            Subscription Plans
          </h3>
          <p className="text-sm text-gray-500 mt-1">Manage pricing tiers and features for hotels</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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