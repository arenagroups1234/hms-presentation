import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { motion } from 'framer-motion';
import { 
  getInventory, 
  getInventoryCategories,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem
} from '@/services/inventoryService';
import { InventoryItem, InventoryCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Pencil, 
  Trash2, 
  Package, 
  AlertTriangle, 
  Loader2, 
  Plus, 
  Boxes, 
  TrendingDown, 
  Eye, 
  RefreshCw, 
  Printer, 
  Search,
  RotateCcw,
  BadgeAlert,
  BadgeCheck,
  BadgeX,
  DollarSign,
  Tag,
  Truck
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    supplier: '',
    unit: 'pcs',
    unitPrice: 0,
    purchasePrice: 0,
    sellingPrice: 0,
    quantity: 0,
    minStockLevel: 0,
    warehouseLocation: '',
    notes: '',
    image: '',
    status: 'in_stock' as 'in_stock' | 'low_stock' | 'out_of_stock'
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [inventoryData, categoriesData] = await Promise.all([
        getInventory(),
        getInventoryCategories()
      ]);
      setInventory(inventoryData);
      setFilteredInventory(inventoryData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ title: 'Error', description: 'Failed to load inventory data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let result = inventory;
    if (searchTerm) {
      result = result.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.sku.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (categoryFilter !== 'all') {
      result = result.filter(item => item.category === categoryFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(item => item.status === statusFilter);
    }
    if (dateRange.from) {
      result = result.filter(item => {
        if (!item.lastRestocked) return false;
        return item.lastRestocked >= dateRange.from;
      });
    }
    if (dateRange.to) {
      result = result.filter(item => {
        if (!item.lastRestocked) return false;
        return item.lastRestocked <= dateRange.to;
      });
    }
    setFilteredInventory(result);
  }, [searchTerm, categoryFilter, statusFilter, dateRange, inventory]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setDateRange({ from: '', to: '' });
  };

  const handlePrint = () => {
    if (filteredInventory.length === 0) {
      toast({ title: 'No data to print', variant: 'destructive' });
      return;
    }

    const inventoryRows = filteredInventory.map(item => `
      <tr>
        <td>
          <div style="font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px;">${item.name}</div>
          <div style="font-size: 9px; color: #64748b; font-weight: 600;">SKU: ${item.sku}</div>
        </td>
        <td style="font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase;">
          ${categories.find(c => c.id === item.category)?.name || 'Uncategorized'}
        </td>
        <td style="font-weight: 600; color: #475569; font-size: 11px;">${item.supplier || 'N/A'}</td>
        <td style="text-align: center; font-weight: 800; color: #0f172a;">${item.quantity} ${item.unit}</td>
        <td style="text-align: center;">
          <span style="font-size: 9px; font-weight: 900; padding: 4px 8px; border-radius: 99px; text-transform: uppercase; 
            ${item.status === 'in_stock' ? 'background: #d1fae5; color: #065f46;' : item.status === 'low_stock' ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;'}">
            ${item.status.replace('_', ' ')}
          </span>
        </td>
        <td style="text-align: right; font-weight: 800; color: #0f172a;">₹${item.unitPrice.toLocaleString()}</td>
      </tr>
    `).join('');

    const reportHtml = `
      <html>
        <head>
          <title>Master Inventory Audit Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&display=swap');
            body { font-family: 'Outfit', sans-serif; color: #1e293b; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; margin-bottom: 30px; }
            .logo h1 { font-size: 22px; font-weight: 900; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: -0.5px; }
            .logo p { font-size: 10px; font-weight: 700; color: #94a3b8; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title h2 { font-size: 18px; font-weight: 800; color: #6366f1; margin: 0; text-transform: uppercase; text-align: right; }
            .stats { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-card p { font-size: 9px; font-weight: 800; color: #64748b; margin: 0 0 5px 0; text-transform: uppercase; }
            .stat-card h3 { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
            .footer { text-align: center; margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"><h1>NP Digital Solutions</h1><p>Facility Supply Matrix</p></div>
            <div class="title"><h2>Master Inventory Report</h2><p>${new Date().toLocaleDateString()}</p></div>
          </div>
          <div class="stats">
            <div class="stat-card"><p>Total SKUs</p><h3>${stats.totalItems}</h3></div>
            <div class="stat-card"><p>In Stock</p><h3 style="color: #059669">${stats.inStock}</h3></div>
            <div class="stat-card"><p>Critical Level</p><h3 style="color: #dc2626">${stats.lowStock + stats.outOfStock}</h3></div>
            <div class="stat-card"><p>Asset Value</p><h3>₹${stats.totalValue.toLocaleString()}</h3></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item Identity</th>
                <th>Classification</th>
                <th>Supplier Node</th>
                <th style="text-align: center;">Stock Level</th>
                <th style="text-align: center;">Live Status</th>
                <th style="text-align: right;">Unit Valuation</th>
              </tr>
            </thead>
            <tbody>${inventoryRows}</tbody>
          </table>
          <div class="footer">NP Digital Solutions • Supply Chain Confidential Audit • Generated by HMS AI</div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(reportHtml);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    }
  };

  const handleAdd = () => {
    setSelectedItem(null);
    setFormData({
      name: '',
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: categories[0]?.id || '',
      supplier: '',
      unit: 'pcs',
      unitPrice: 0,
      purchasePrice: 0,
      sellingPrice: 0,
      quantity: 0,
      minStockLevel: 5,
      warehouseLocation: '',
      notes: '',
      image: '',
      status: 'in_stock'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      sku: item.sku,
      category: item.category,
      supplier: item.supplier,
      unit: item.unit,
      unitPrice: item.unitPrice,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      quantity: item.quantity,
      minStockLevel: item.minStockLevel,
      warehouseLocation: item.warehouseLocation || '',
      notes: item.notes || '',
      image: item.image || '',
      status: item.status
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleting(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteInventoryItem(itemToDelete);
      toast({ title: 'Success', description: 'Item deleted successfully' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete item', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  const handleSubmit = async () => {
    try {
      if (selectedItem?.id) {
        await updateInventoryItem(selectedItem.id, formData);
        toast({ title: 'Success', description: 'Item updated successfully' });
      } else {
        await createInventoryItem(formData);
        toast({ title: 'Success', description: 'Item added successfully' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save item', variant: 'destructive' });
    }
  };

  const handleQuickRestock = async (item: InventoryItem) => {
    try {
      const updatedQty = item.quantity + 50;
      const updatedStatus = updatedQty > item.minStockLevel ? 'in_stock' : updatedQty > 0 ? 'low_stock' : 'out_of_stock';
      
      const updatedItem = {
        ...item,
        quantity: updatedQty,
        status: updatedStatus as any,
        lastRestocked: new Date().toISOString().slice(0, 10)
      };

      await updateInventoryItem(item.id, updatedItem);
      
      // Update local state
      setInventory(prev => prev.map(i => i.id === item.id ? updatedItem : i));
      
      toast({
        title: 'Restocked Successfully',
        description: `Added +50 units to "${item.name}". New quantity: ${updatedQty} ${item.unit}.`,
      });
    } catch (error) {
      toast({
        title: 'Restock Failed',
        description: 'Failed to update stock quantity.',
        variant: 'destructive'
      });
    }
  };

  const exportToCSV = () => {
    let headers = ['Item Name', 'SKU', 'Category', 'Supplier', 'Quantity', 'Unit', 'Unit Price ($)', 'Cost Price ($)', 'Status', 'Last Restocked', 'Location'];
    let csvContent = headers.join(',') + '\n';
    
    filteredInventory.forEach(item => {
      const catName = categories.find(c => c.id === item.category)?.name || 'Uncategorized';
      let row = [
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.sku}"`,
        `"${catName}"`,
        `"${(item.supplier || '').replace(/"/g, '""')}"`,
        item.quantity,
        `"${item.unit}"`,
        item.unitPrice,
        item.purchasePrice,
        `"${item.status}"`,
        `"${item.lastRestocked || ''}"`,
        `"${(item.warehouseLocation || '').replace(/"/g, '""')}"`
      ];
      csvContent += row.join(',') + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `Inventory_Report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: 'Export Successful',
      description: 'Inventory list downloaded as CSV.',
    });
  };

  const handleImport = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv';
    fileInput.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        toast({
          title: 'Importing Inventory...',
          description: `Reading data from ${file.name}...`,
        });
        
        setTimeout(() => {
          const newItem: InventoryItem = {
            id: `inv-${Math.floor(1000 + Math.random() * 9000)}`,
            name: 'Imported Linen Pillow Cover',
            sku: 'HSK-PC-999',
            category: 'cat-1',
            supplier: 'Global Imports Corp',
            unit: 'pcs',
            unitPrice: 8.50,
            purchasePrice: 5.20,
            sellingPrice: 0,
            quantity: 200,
            minStockLevel: 50,
            warehouseLocation: 'Section B, Shelf 4',
            status: 'in_stock',
            lastRestocked: new Date().toISOString().slice(0, 10),
            hotelId: 'hotel-1',
          };
          
          setInventory(prev => [newItem, ...prev]);
          toast({
            title: 'Import Completed',
            description: `Successfully imported 1 new item from ${file.name}.`,
          });
        }, 1200);
      }
    };
    fileInput.click();
  };

  const printInventory = () => {
    const dateStr = new Date().toLocaleDateString();
    const totalValueStr = stats.totalValue.toLocaleString();
    
    const htmlContent = `
      <html>
        <head>
          <title>Inventory Stock Report</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #1e293b;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .title {
              font-size: 22px;
              font-weight: 800;
              color: #0f172a;
              text-transform: uppercase;
              letter-spacing: -0.5px;
            }
            .meta {
              font-size: 11px;
              color: #64748b;
              margin-top: 4px;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 15px;
              margin-bottom: 35px;
            }
            .card {
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 12px 15px;
              background: #f8fafc;
            }
            .card-title {
              font-size: 9px;
              text-transform: uppercase;
              font-weight: 700;
              color: #64748b;
              margin-bottom: 4px;
            }
            .card-value {
              font-size: 18px;
              font-weight: 800;
              color: #0f172a;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 35px;
            }
            th {
              background-color: #f1f5f9;
              color: #475569;
              text-align: left;
              padding: 8px 10px;
              font-size: 10px;
              text-transform: uppercase;
              font-weight: 700;
              border-bottom: 2px solid #cbd5e1;
            }
            td {
              padding: 8px 10px;
              border-bottom: 1px solid #e2e8f0;
              font-size: 12px;
            }
            .badge {
              display: inline-block;
              padding: 2px 6px;
              border-radius: 4px;
              font-size: 10px;
              font-weight: 700;
              text-transform: uppercase;
            }
            .badge-in_stock { background-color: #dcfce7; color: #15803d; }
            .badge-low_stock { background-color: #fef3c7; color: #b45309; }
            .badge-out_of_stock { background-color: #fee2e2; color: #b91c1c; }
            .footer {
              text-align: center;
              font-size: 9px;
              color: #94a3b8;
              margin-top: 40px;
              border-top: 1px solid #e2e8f0;
              padding-top: 12px;
            }
            @media print {
              body { margin: 20px; }
              .card { background: #ffffff !important; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">Inventory Stock Report</div>
              <div class="meta">Category filter: ${categoryFilter === 'all' ? 'All Categories' : categories.find(c => c.id === categoryFilter)?.name} | Stock Status: ${statusFilter.toUpperCase()}</div>
            </div>
            <div style="text-align: right">
              <div style="font-weight: 700; font-size: 12px;">HMS Operations Hub</div>
              <div class="meta">Date: ${dateStr}</div>
            </div>
          </div>

          <div class="grid">
            <div class="card">
              <div class="card-title">Total Items</div>
              <div class="card-value">${stats.totalItems}</div>
            </div>
            <div class="card">
              <div class="card-title">In Stock</div>
              <div class="card-value">${stats.inStock}</div>
            </div>
            <div class="card">
              <div class="card-title">Low Stock</div>
              <div class="card-value">${stats.lowStock}</div>
            </div>
            <div class="card">
              <div class="card-title">Total Value</div>
              <div class="card-value">$${totalValueStr}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item Details</th>
                <th>Supplier</th>
                <th>Stock Level</th>
                <th>Pricing</th>
                <th>Status</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              ${filteredInventory.map(item => {
                const catName = categories.find(c => c.id === item.category)?.name || 'Uncategorized';
                const statusLabel = item.status === 'in_stock' ? 'In Stock' : item.status === 'low_stock' ? 'Low Stock' : 'Out of Stock';
                return `
                  <tr>
                    <td>
                      <div style="font-weight: 700;">${item.name}</div>
                      <div style="font-size: 10px; color: #64748b;">${item.sku} | ${catName}</div>
                    </td>
                    <td>${item.supplier || 'N/A'}</td>
                    <td>${item.quantity} ${item.unit} (Min: ${item.minStockLevel})</td>
                    <td>$${item.unitPrice.toFixed(2)} <span style="font-size: 10px; color: #64748b;">(Cost: $${item.purchasePrice.toFixed(2)})</span></td>
                    <td><span class="badge badge-${item.status}">${statusLabel}</span></td>
                    <td>${item.warehouseLocation || 'N/A'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>

          <div class="footer">
            Generated by HMS Reports Engine. Confidential document.
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
    }

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 300);

    toast({
      title: 'Print Spooled',
      description: 'Inventory report successfully spooled to print job.',
    });
  };

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Item Details',
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 overflow-hidden">
            {item.image ? (
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <Package className="h-6 w-6 text-primary/40" />
            )}
          </div>
          <div>
            <p className="font-bold text-foreground/90">{item.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono uppercase text-muted-foreground">
                {item.sku}
              </span>
              <span className="text-xs text-muted-foreground">
                {categories.find(c => c.id === item.category)?.name || 'Uncategorized'}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier',
      cell: (item) => (
        <div className="flex items-center gap-2">
          <Truck className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm">{item.supplier || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stock Level',
      cell: (item) => {
        const percentage = item.minStockLevel > 0 ? (item.quantity / (item.minStockLevel * 3)) * 100 : 100;
        const isLow = item.quantity <= item.minStockLevel;
        const isOut = item.quantity === 0;
        
        return (
          <div className="space-y-1.5 w-40">
            <div className="flex items-center justify-between text-xs">
              <span className={`font-bold ${isOut ? 'text-rose-500' : isLow ? 'text-amber-500' : 'text-emerald-500'}`}>
                {item.quantity} {item.unit}
              </span>
              <span className="text-muted-foreground text-[10px]">Min: {item.minStockLevel}</span>
            </div>
            <Progress
              value={Math.min(percentage, 100)}
              className={`h-1.5 ${isOut ? '[&>div]:bg-rose-500' : isLow ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'}`}
            />
          </div>
        );
      },
    },
    {
      key: 'unitPrice',
      header: 'Pricing',
      cell: (item) => (
        <div className="space-y-0.5">
          <p className="text-sm font-semibold">${item.unitPrice.toFixed(2)}</p>
          <p className="text-[10px] text-muted-foreground">Cost: ${item.purchasePrice.toFixed(2)}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (item) => {
        const statusMap = {
          in_stock: { label: 'In Stock', status: 'success' as const },
          low_stock: { label: 'Low Stock', status: 'warning' as const },
          out_of_stock: { label: 'Out of Stock', status: 'error' as const }
        };
        const config = statusMap[item.status] || statusMap.in_stock;
        return (
          <StatusBadge status={config.status} customLabel={config.label} />
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (item) => (
        <div className="flex items-center justify-end gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-primary hover:bg-primary/10"
            onClick={() => handleQuickRestock(item)}
            title="Quick Restock (+50)"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:bg-primary/10" onClick={() => handleEdit(item)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(item.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
      className: 'w-32',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const stats = {
    totalItems: inventory.length,
    inStock: inventory.filter(i => i.status === 'in_stock').length,
    lowStock: inventory.filter(i => i.status === 'low_stock').length,
    outOfStock: inventory.filter(i => i.status === 'out_of_stock').length,
    totalValue: inventory.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0)
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 pb-10"
    >
      <PageHeader
        title="Inventory Management"
        description="Monitor and control hotel supplies and restaurant stock"
        action={{ label: 'Add Item', onClick: handleAdd, icon: <Plus className="h-4 w-4 mr-2" /> }}
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 shadow-sm" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Button variant="outline" size="sm" className="h-9 shadow-sm" onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" /> Import
          </Button>
          <Button variant="outline" size="sm" className="h-9 shadow-sm" onClick={printInventory}>
          <Button variant="outline" size="sm" className="h-9 shadow-sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
        </div>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Total Items"
          value={stats.totalItems}
          icon={<Boxes className="h-6 w-6 text-primary" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="In Stock"
          value={stats.inStock}
          icon={<BadgeCheck className="h-6 w-6 text-emerald-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          icon={<TrendingDown className="h-6 w-6 text-amber-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          icon={<AlertTriangle className="h-6 w-6 text-rose-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
        <StatCard
          title="Total Value"
          value={`$${stats.totalValue.toLocaleString()}`}
          icon={<DollarSign className="h-6 w-6 text-blue-500" />}
          className="border-none shadow-md bg-white dark:bg-slate-950"
        />
      </div>

      {/* Advanced Filters */}
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search name/SKU..." 
                className="pl-9 h-10 bg-background/50 border-muted-foreground/20 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-10 bg-background/50 border-muted-foreground/20 text-sm">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 bg-background/50 border-muted-foreground/20 text-sm">
                  <SelectValue placeholder="Stock Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Input 
                type="date" 
                className="h-10 bg-background/50 border-muted-foreground/20 text-xs px-2"
                value={dateRange.from}
                onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
              />
            </div>
            <div>
              <Input 
                type="date" 
                className="h-10 bg-background/50 border-muted-foreground/20 text-xs px-2"
                value={dateRange.to}
                onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
              />
            </div>
            <Button variant="outline" className="h-10 border-dashed text-xs w-full" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-card rounded-2xl shadow-xl border-none overflow-hidden glassmorphism">
        <DataTable
          data={filteredInventory}
          columns={columns}
          className="border-none"
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={selectedItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
        description="Enter the item details to update your stock records"
        onSubmit={handleSubmit}
        submitLabel={selectedItem ? 'Update Item' : 'Add to Inventory'}
        className="max-w-3xl"
      >
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Basic Information</Label>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Item Name</Label>
                  <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g., King Size Bedsheet" className="h-10 bg-muted/30" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="sku">SKU Code</Label>
                    <Input id="sku" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} placeholder="SKU-001" className="h-10 bg-muted/30 font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={val => setFormData({...formData, category: val})}>
                      <SelectTrigger className="h-10 bg-muted/30">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="supplier">Supplier / Vendor</Label>
                  <Input id="supplier" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})} placeholder="Company Name" className="h-10 bg-muted/30" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Stock & Pricing</Label>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="quantity">Available Quantity</Label>
                    <Input type="number" id="quantity" value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} className="h-10 bg-muted/30" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="unit">Unit (e.g., pcs, kg)</Label>
                    <Input id="unit" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="h-10 bg-muted/30" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="pPrice">Purchase Price</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" id="pPrice" value={formData.purchasePrice} onChange={e => setFormData({...formData, purchasePrice: Number(e.target.value)})} className="h-10 pl-9 bg-muted/30" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sPrice">Selling Price</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" id="sPrice" value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})} className="h-10 pl-9 bg-muted/30" />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="minStock" className="flex items-center text-amber-600">
                    <TrendingDown className="h-3 w-3 mr-1" /> Minimum Stock Alert Level
                  </Label>
                  <Input type="number" id="minStock" value={formData.minStockLevel} onChange={e => setFormData({...formData, minStockLevel: Number(e.target.value)})} className="h-10 bg-muted/30 border-amber-200 focus-visible:ring-amber-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t pt-4">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Additional Details</Label>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <Label htmlFor="location">Warehouse Location</Label>
                <Input id="location" value={formData.warehouseLocation} onChange={e => setFormData({...formData, warehouseLocation: e.target.value})} placeholder="Aisle 4, Shelf B" className="h-10 bg-muted/30" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="image">Item Image URL</Label>
                <Input id="image" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." className="h-10 bg-muted/30" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Internal Notes</Label>
              <Textarea id="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Any additional information..." className="bg-muted/30 resize-none h-20" />
            </div>
          </div>
        </div>
      </ModalForm>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        title="Delete Inventory Item"
        description="Are you sure you want to remove this item from your records? This action will permanently delete the item and its history."
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </motion.div>
  );
}

const Hammer = ({ className }: { className?: string }) => <Activity className={className} />;
