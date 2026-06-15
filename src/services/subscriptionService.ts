import { SubscriptionHistory, SubscriptionPlan } from '@/types';
import { mockSubscriptionHistory, mockSubscriptionPlans } from '@/data/mockData';

export type MembershipPlan = SubscriptionPlan;
export type PlanFeature = { code: string; name: string };
export type PlanLimit = { code: string; name: string };

export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  return Promise.resolve(mockSubscriptionPlans);
};

export const getMembershipPlans = getSubscriptionPlans;

export const getAvailableOptions = async () => {
  return Promise.resolve({
    feature_codes: [
      { code: 'ROOM_MGMT', name: 'Room Management' },
      { code: 'RESTAURANT', name: 'Restaurant POS' },
      { code: 'INVENTORY', name: 'Inventory Control' },
      { code: 'HRMS', name: 'Staff & HRMS' }
    ],
    limit_codes: [
      { code: 'MAX_ROOMS', name: 'Max Rooms' },
      { code: 'MAX_STAFF', name: 'Max Staff' },
      { code: 'MAX_HOTELS', name: 'Max Hotels' }
    ]
  });
};

export const getSubscriptionPlanById = async (id: string): Promise<SubscriptionPlan> => {
  const plan = mockSubscriptionPlans.find(p => p.id === id) || mockSubscriptionPlans[0];
  return Promise.resolve(plan);
};

export const createSubscriptionPlan = async (data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> => {
  const newPlan = { ...mockSubscriptionPlans[0], ...data, id: `plan-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newPlan as SubscriptionPlan);
};

export const createMembershipPlan = createSubscriptionPlan;

export const updateSubscriptionPlan = async (id: string, data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> => {
  const plan = mockSubscriptionPlans.find(p => p.id === id) || mockSubscriptionPlans[0];
  return Promise.resolve({ ...plan, ...data });
};

export const updateMembershipPlan = updateSubscriptionPlan;

export const deleteSubscriptionPlan = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const deleteMembershipPlan = deleteSubscriptionPlan;

export const getMySubscription = async () => {
  return Promise.resolve({
    id: 'sub-1',
    plan: mockSubscriptionPlans[1],
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    autoRenew: true
  });
};

export const getSubscriptionHistory = async (): Promise<SubscriptionHistory[]> => {
  return Promise.resolve(mockSubscriptionHistory);
};

export const getActiveSubscription = async () => {
  return Promise.resolve({
    plan: mockSubscriptionPlans[1], // Professional
    startDate: '2024-01-01',
    expiryDate: '2024-12-31',
    daysRemaining: 332,
    status: 'active'
  });
};
