import { mockOrders } from '@/data/mockData';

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

const mapMockOrderToInvoice = (order: any): RestaurantInvoice => ({
  id: `inv-${order.id}`,
  order: order.id,
  total_amount: order.totalAmount,
  tax_amount: order.totalAmount * 0.18,
  net_amount: order.totalAmount * 1.18,
  payment_status: order.paymentStatus === 'paid' ? 'PAID' : 'UNPAID',
  payment_method: order.paymentMethod?.toUpperCase() as any || 'CASH',
  created_at: order.createdAt,
});

export const getInvoices = async (params?: any): Promise<RestaurantInvoice[]> => {
  return Promise.resolve(mockOrders.map(mapMockOrderToInvoice));
};

export const createInvoice = async (data: Partial<RestaurantInvoice>): Promise<RestaurantInvoice> => {
  const newInvoice = { ...mapMockOrderToInvoice(mockOrders[0]), ...data, id: `inv-${Date.now()}` };
  return Promise.resolve(newInvoice);
};

export const getInvoiceById = async (id: string): Promise<RestaurantInvoice> => {
  const orderId = id.replace('inv-', '');
  const order = mockOrders.find(o => o.id === orderId) || mockOrders[0];
  return Promise.resolve(mapMockOrderToInvoice(order));
};

export const addPayment = async (id: string, paymentData: any): Promise<any> => {
  const orderId = id.replace('inv-', '');
  const order = mockOrders.find(o => o.id === orderId) || mockOrders[0];
  return Promise.resolve({ ...mapMockOrderToInvoice(order), payment_status: 'PAID' });
};
