'use client';

import React, { useState } from 'react';
import { X, Building2, MapPin, BedDouble, ChevronDown, CheckCircle2, XCircle } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: number;
}

interface Hotel {
  id: string;
  name: string;
  location: string;
  totalRooms: number;
  email?: string;
  phone?: string;
  documents?: string[];
}

interface HotelReviewModalProps {
  hotel: Hotel;
  plans: Plan[];
  onClose: () => void;
  onApprove: (hotelId: string, planId: string, notes: string) => void;
  onReject: (hotelId: string, reason: string) => void;
}

export default function HotelReviewModal({ hotel, plans, onClose, onApprove, onReject }: HotelReviewModalProps) {
  const [selectedPlan, setSelectedPlan] = useState(plans[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'details' | 'documents' | 'action'>('details');
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = () => {
    onApprove(hotel.id, selectedPlan, notes);
    onClose();
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    onReject(hotel.id, rejectReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Review Hotel Application</h3>
            <p className="text-sm text-gray-500">Application received on {new Date().toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {['details', 'documents', 'action'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab 
                  ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50/30' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab === 'details' ? 'Hotel Details' : tab === 'documents' ? 'Documents' : 'Take Action'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Hotel Name</p>
                    <p className="text-base font-semibold text-gray-900">{hotel.name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Location</p>
                    <p className="text-base font-semibold text-gray-900">{hotel.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BedDouble className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Rooms</p>
                    <p className="text-base font-semibold text-gray-900">{hotel.totalRooms} rooms</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-500 mb-2">Contact Information</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Email:</span>
                    <p className="text-gray-900">{hotel.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Phone:</span>
                    <p className="text-gray-900">{hotel.phone || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">Please verify the following documents before approval:</p>
              {hotel.documents?.length ? (
                <div className="space-y-2">
                  {hotel.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <span className="text-sm font-medium text-gray-700">{doc}</span>
                      <button className="text-sm text-orange-600 hover:underline">View</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No documents uploaded yet</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'action' && (
            <div className="space-y-6">
              {/* Plan Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assign Subscription Plan</label>
                <div className="relative">
                  <select
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 appearance-none bg-white focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} - ₹{plan.price.toLocaleString()}/month
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-5 h-5 text-gray-400 absolute right-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Approval Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500"
                  rows={3}
                  placeholder="Add any notes for the hotel..."
                />
              </div>

              {/* Reject Reason (if rejecting) */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Or Reject Application</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-red-500"
                  rows={2}
                  placeholder="Reason for rejection (required if rejecting)..."
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex gap-3">
          {activeTab === 'action' ? (
            <>
              <button
                onClick={handleApprove}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white py-3 rounded-lg font-medium hover:bg-emerald-600 transition-colors"
              >
                <CheckCircle2 className="w-5 h-5" />
                Approve & Activate
              </button>
              <button
                onClick={handleReject}
                className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
                Reject
              </button>
            </>
          ) : (
            <button
              onClick={() => setActiveTab('action')}
              className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              Continue to Action
            </button>
          )}
        </div>
      </div>
    </div>
  );
}