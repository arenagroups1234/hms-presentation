import { mockInventory } from '@/data/mockData';

export interface InventoryItem {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock_level: number;
  current_stock_level: number;
  hotel?: string;
}

export interface InventoryCategory {
  id?: string;
  name: string;
  description?: string;
  hotel?: string;
  created_at?: string;
}

export const getInventory = async (params?: any): Promise<InventoryItem[]> => {
  return mockInventory.map(i => ({
    id: i.id,
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    min_stock_level: i.minStock,
    current_stock_level: i.quantity,
    hotel: i.hotelId
  }));
};

export const getInventoryCategories = async (params?: any): Promise<InventoryCategory[]> => {
  const categories = Array.from(new Set(mockInventory.map(i => i.category)));
  return categories.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    name: c,
    description: `Category for ${c}`,
    hotel: 'hotel-1',
    created_at: '2023-01-01'
  }));
};

export const createInventoryCategory = async (data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  return {
    ...data,
    id: `cat-${Math.random().toString(36).substr(2, 9)}`,
  } as InventoryCategory;
};

export const getInventoryCategoryById = async (id: string): Promise<InventoryCategory> => {
  return {
    id,
    name: 'Linens',
    description: 'Category for Linens',
    hotel: 'hotel-1',
    created_at: '2023-01-01'
  };
};

export const updateInventoryCategory = async (id: string, data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  return { ...data, id } as InventoryCategory;
};

export const partialUpdateInventoryCategory = async (id: string, data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  return { ...data, id } as InventoryCategory;
};

export const deleteInventoryCategory = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const createInventoryItem = async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
  return {
    ...data,
    id: `inv-${Math.random().toString(36).substr(2, 9)}`,
  } as InventoryItem;
};

export const getInventoryItemById = async (id: string): Promise<InventoryItem> => {
  const i = mockInventory.find(item => item.id === id);
  if (!i) throw new Error('Inventory item not found');
  return {
    id: i.id,
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    min_stock_level: i.minStock,
    current_stock_level: i.quantity,
    hotel: i.hotelId
  };
};

export const updateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  return { ...data, id } as InventoryItem;
};

export const partialUpdateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const item = await getInventoryItemById(id);
  return { ...item, ...data, id };
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  return Promise.resolve();
};
