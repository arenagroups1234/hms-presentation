import { Order } from '@/types';
import apiClient from '@/api/client';

export type RestaurantOrder = Order;

// Backend → Frontend mapping
const mapOrder = (o: any): Order => ({
  id: o.id,
  kotNumber: o.kot_number ?? o.kotNumber ?? '',
  customerName: o.customer_name ?? o.customerName ?? 'Walk-in',
  type: o.order_type ?? o.type ?? 'dine_in',
  tableNumber: o.table_number ?? o.tableNumber ?? '',
  roomNumber: o.room_number ?? o.roomNumber ?? '',
  items: (o.items ?? []).map((i: any) => ({
    menuItemId: i.menu_item ?? i.menuItemId ?? '',
    name: i.menu_item_name ?? i.name ?? '',
    quantity: i.quantity ?? 1,
    price: parseFloat(i.unit_price ?? i.price ?? 0),
    notes: i.notes ?? '',
  })),
  totalAmount: parseFloat(o.total_amount ?? o.totalAmount ?? 0),
  status: o.status ?? 'pending',
  paymentStatus: o.payment_status ?? o.paymentStatus ?? 'pending',
  estimatedTime: o.estimated_time ?? o.estimatedTime ?? 20,
  source: o.source ?? 'direct',
  createdAt: o.created_at ?? o.createdAt ?? '',
  hotelId: o.hotel ?? '',
});

export const getOrders = async (params?: any): Promise<Order[]> => {
  const response = await apiClient.get('/restaurant/orders/', { params });
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(mapOrder);
};

export const getOrderById = async (id: string): Promise<Order> => {
  const response = await apiClient.get(`/restaurant/orders/${id}/`);
  return mapOrder(response.data);
};

export const createOrder = async (data: Partial<Order>): Promise<Order> => {
  // Map frontend fields → backend serializer fields
  const payload: any = {
    type: data.type ?? 'dine_in',           // backend serializer uses 'type' (maps to order_type)
    customer_name: data.customerName,
    paymentMethod: data.paymentMethod,
    paymentStatus: data.paymentStatus ?? 'pending',
    estimatedTime: data.estimatedTime ?? 20,
    items: (data.items ?? []).map(i => ({
      menuItemId: i.menuItemId,
      quantity: i.quantity,
      notes: i.notes ?? '',
    })),
  };

  // Table / room lookup fields
  if (data.type === 'dine_in' && data.tableNumber) {
    payload.inputTableNumber = data.tableNumber;
  }
  if (data.type === 'room_service' && data.roomNumber) {
    payload.inputRoomNumber = data.roomNumber;
  }

  if ((data as any).hotel) {
    payload.hotel = (data as any).hotel;
  }

  const response = await apiClient.post('/restaurant/orders/', payload);
  return mapOrder(response.data);
};

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<Order> => {
  const response = await apiClient.patch(`/restaurant/orders/${id}/`, { status });
  return mapOrder(response.data);
};

export const updateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const response = await apiClient.put(`/restaurant/orders/${id}/`, data);
  return mapOrder(response.data);
};

export const partialUpdateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const response = await apiClient.patch(`/restaurant/orders/${id}/`, data);
  return mapOrder(response.data);
};

export const deleteOrder = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/orders/${id}/`);
};
