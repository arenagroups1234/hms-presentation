import apiClient from '@/api/client';

export interface RestaurantInvoice {
  id?: string;
  order: string;
  total_amount: number;
  tax_amount: number;
  net_amount: number;
  payment_status: 'PAID' | 'UNPAID' | 'PARTIAL';
  payment_method?: 'CASH' | 'CARD' | 'UPI';
  created_at?: string;
}

export const getInvoices = async (params?: any): Promise<RestaurantInvoice[]> => {
  const response = await apiClient.get('/restaurant-admin/invoices/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createInvoice = async (data: Partial<RestaurantInvoice>): Promise<RestaurantInvoice> => {
  const response = await apiClient.post('/restaurant-admin/invoices/', data);
  return response.data;
};

export const getInvoiceById = async (id: string): Promise<RestaurantInvoice> => {
  const response = await apiClient.get(`/restaurant-admin/invoices/${id}/`);
  return response.data;
};

export const addPayment = async (id: string, paymentData: any): Promise<any> => {
  const response = await apiClient.post(`/restaurant-admin/invoices/${id}/add_payment/`, paymentData);
  return response.data;
};
