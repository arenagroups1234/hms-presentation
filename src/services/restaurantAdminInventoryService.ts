import { RestaurantInventoryItem } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export interface InventoryItem extends RestaurantInventoryItem {
  current_stock_level: number;
  min_stock_level: number;
}

const normaliseInv = (i: any): InventoryItem => ({
  ...i,
  quantity: Number(i.current_stock_level ?? i.quantity ?? 0),
  minStock: Number(i.min_stock_level ?? i.minStock ?? 0),
  current_stock_level: Number(i.current_stock_level ?? i.quantity ?? 0),
  min_stock_level: Number(i.min_stock_level ?? i.minStock ?? 0),
});

export const getInventory = async (): Promise<InventoryItem[]> => {
  const db = getMockDb();
  return db.restaurantInventory.map(normaliseInv);
};

export const createRestaurantInventoryItem = async (
  data: Partial<InventoryItem>
): Promise<InventoryItem> => {
  const db = getMockDb();
  const created = normaliseInv({
    id: uid('r-inv'),
    name: data.name || 'New Ingredient',
    category: data.category || 'Groceries',
    unit: data.unit || 'kg',
    price: data.price ?? 100,
    vendorId: data.vendorId || 'vendor-3',
    vendorName: data.vendorName || 'Gourmet Foods Inc',
    lastRestocked: new Date().toISOString().split('T')[0],
    purchaseHistory: [],
    hotelId: 'hotel-1',
    ...data,
  });
  db.restaurantInventory.unshift(created);
  saveMockDb(db);
  return created;
};

export const updateRestaurantInventoryItem = async (
  id: string,
  data: Partial<InventoryItem>
): Promise<InventoryItem> => {
  const db = getMockDb();
  const idx = db.restaurantInventory.findIndex((i) => i.id === id);
  if (idx !== -1) {
    db.restaurantInventory[idx] = normaliseInv({ ...db.restaurantInventory[idx], ...data, id });
    saveMockDb(db);
    return db.restaurantInventory[idx];
  }
  return normaliseInv({ ...data, id });
};

export const deleteRestaurantInventoryItem = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.restaurantInventory = db.restaurantInventory.filter((i) => i.id !== id);
  saveMockDb(db);
};

export const addStock = async (
  id: string,
  quantity: number,
  price: number
): Promise<InventoryItem> => {
  const db = getMockDb();
  const idx = db.restaurantInventory.findIndex((i) => i.id === id);
  if (idx !== -1) {
    const item = db.restaurantInventory[idx];
    const nextQty = Number(item.current_stock_level ?? item.quantity ?? 0) + quantity;
    const newHistory = [
      ...(item.purchaseHistory || []),
      { date: new Date().toISOString().split('T')[0], quantity, price },
    ];
    db.restaurantInventory[idx] = normaliseInv({
      ...item,
      quantity: nextQty,
      current_stock_level: nextQty,
      purchaseHistory: newHistory,
      lastRestocked: new Date().toISOString().split('T')[0],
    });
    saveMockDb(db);
    return db.restaurantInventory[idx];
  }
  return normaliseInv({ id, quantity });
};
