import { InventoryItem, InventoryCategory } from '@/types';

// Mock Data for Categories
export const mockCategories: InventoryCategory[] = [
  {
    id: 'cat-1',
    name: 'Housekeeping',
    description: 'Cleaning supplies, linens, and toiletries',
    icon: 'Home',
    status: 'active',
    displayOrder: 1,
    totalItems: 45,
    hotelId: 'hotel-1',
    createdAt: '2023-01-15T10:00:00Z'
  },
  {
    id: 'cat-2',
    name: 'Kitchen',
    description: 'Food items, spices, and kitchen equipment',
    icon: 'Utensils',
    status: 'active',
    displayOrder: 2,
    totalItems: 120,
    hotelId: 'hotel-1',
    createdAt: '2023-01-20T11:30:00Z'
  },
  {
    id: 'cat-3',
    name: 'Office Stationery',
    description: 'Paper, pens, and other office supplies',
    icon: 'PenTool',
    status: 'active',
    displayOrder: 3,
    totalItems: 28,
    hotelId: 'hotel-1',
    createdAt: '2023-02-05T09:15:00Z'
  },
  {
    id: 'cat-4',
    name: 'Maintenance',
    description: 'Electrical and plumbing supplies',
    icon: 'Settings',
    status: 'inactive',
    displayOrder: 4,
    totalItems: 12,
    hotelId: 'hotel-1',
    createdAt: '2023-03-10T14:45:00Z'
  }
];

// Mock Data for Inventory Items
export const mockInventoryItems: InventoryItem[] = [
  {
    id: 'inv-1',
    name: 'Cotton Bedsheet - King Size',
    sku: 'HSK-BS-001',
    category: 'cat-1',
    supplier: 'Luxury Linens Ltd',
    unit: 'pcs',
    unitPrice: 25.00,
    purchasePrice: 18.50,
    sellingPrice: 0,
    quantity: 150,
    minStockLevel: 50,
    currentStockLevel: 150,
    warehouseLocation: 'Section A, Shelf 3',
    status: 'in_stock',
    lastRestocked: '2024-05-20',
    hotelId: 'hotel-1',
  },
  {
    id: 'inv-2',
    name: 'Organic Green Tea Bags',
    sku: 'KTN-TEA-042',
    category: 'cat-2',
    supplier: 'Fresh Brews Co',
    unit: 'box',
    unitPrice: 12.00,
    purchasePrice: 8.00,
    sellingPrice: 15.00,
    quantity: 15,
    minStockLevel: 30,
    currentStockLevel: 15,
    warehouseLocation: 'Kitchen Pantry, Shelf 2',
    status: 'low_stock',
    lastRestocked: '2024-04-15',
    hotelId: 'hotel-1',
  },
  {
    id: 'inv-3',
    name: 'Bath Towels - Premium White',
    sku: 'HSK-TW-005',
    category: 'cat-1',
    supplier: 'Luxury Linens Ltd',
    unit: 'pcs',
    unitPrice: 15.00,
    purchasePrice: 10.00,
    sellingPrice: 0,
    quantity: 0,
    minStockLevel: 40,
    currentStockLevel: 0,
    warehouseLocation: 'Section A, Shelf 1',
    status: 'out_of_stock',
    lastRestocked: '2024-03-10',
    hotelId: 'hotel-1',
  },
  {
    id: 'inv-4',
    name: 'Printing Paper - A4',
    sku: 'OFF-PAP-001',
    category: 'cat-3',
    supplier: 'Office Depot',
    unit: 'ream',
    unitPrice: 5.50,
    purchasePrice: 4.20,
    sellingPrice: 0,
    quantity: 45,
    minStockLevel: 10,
    currentStockLevel: 45,
    warehouseLocation: 'Admin Office, Cabinet 1',
    status: 'in_stock',
    lastRestocked: '2024-06-01',
    hotelId: 'hotel-1',
  }
];

export const getInventory = async (params?: any): Promise<InventoryItem[]> => {
  return mockInventoryItems;
};

export const getInventoryCategories = async (params?: any): Promise<InventoryCategory[]> => {
  return mockCategories;
};

export const createInventoryCategory = async (data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  const newCategory: InventoryCategory = {
    ...data,
    id: `cat-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    hotelId: 'hotel-1',
    status: data.status || 'active',
    displayOrder: data.displayOrder || 0,
    totalItems: 0
  } as InventoryCategory;
  mockCategories.push(newCategory);
  return newCategory;
};

export const updateInventoryCategory = async (id: string, data: Partial<InventoryCategory>): Promise<InventoryCategory> => {
  const index = mockCategories.findIndex(c => c.id === id);
  if (index !== -1) {
    mockCategories[index] = { ...mockCategories[index], ...data };
    return mockCategories[index];
  }
  return { id } as InventoryCategory;
};

export const deleteInventoryCategory = async (id: string): Promise<void> => {
  const index = mockCategories.findIndex(c => c.id === id);
  if (index !== -1) {
    mockCategories.splice(index, 1);
  }
  return Promise.resolve();
};

export const createInventoryItem = async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const newItem: InventoryItem = {
    ...data,
    id: `inv-${Math.floor(1000 + Math.random() * 9000)}`,
    hotelId: 'hotel-1',
    lastRestocked: new Date().toISOString().split('T')[0],
    quantity: data.quantity || 0,
    minStockLevel: data.minStockLevel || 0,
    unitPrice: data.unitPrice || 0,
    purchasePrice: data.purchasePrice || 0,
    status: ((data.quantity || 0) === 0 ? 'out_of_stock' : (data.quantity || 0) <= (data.minStockLevel || 0) ? 'low_stock' : 'in_stock') as any,
  } as InventoryItem;
  mockInventoryItems.push(newItem);
  return newItem;
};

export const updateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const index = mockInventoryItems.findIndex(i => i.id === id);
  if (index !== -1) {
    const updatedQty = data.quantity !== undefined ? data.quantity : mockInventoryItems[index].quantity;
    const minLevel = data.minStockLevel !== undefined ? data.minStockLevel : mockInventoryItems[index].minStockLevel;
    const updatedStatus = updatedQty === 0 ? 'out_of_stock' : updatedQty <= minLevel ? 'low_stock' : 'in_stock';
    
    mockInventoryItems[index] = { 
      ...mockInventoryItems[index], 
      ...data,
      status: updatedStatus as any
    };
    return mockInventoryItems[index];
  }
  return { id } as InventoryItem;
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  const index = mockInventoryItems.findIndex(i => i.id === id);
  if (index !== -1) {
    mockInventoryItems.splice(index, 1);
  }
  return Promise.resolve();
};
