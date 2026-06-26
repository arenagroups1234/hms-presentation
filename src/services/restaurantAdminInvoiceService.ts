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
  const response = await apiClient.get('/restaurant/invoices/', { params });
  return response.data;
};

export const getInvoiceById = async (id: string): Promise<RestaurantInvoice> => {
  const orderId = id.replace('inv-', '');
  const response = await apiClient.get(`/restaurant/invoices/${orderId}/`);
  return response.data;
};

export const addPayment = async (id: string, paymentData: any): Promise<RestaurantInvoice> => {
  const orderId = id.replace('inv-', '');
  const response = await apiClient.post(`/restaurant/invoices/${orderId}/add-payment/`, paymentData);
  return response.data;
};
