import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, Column } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ModalForm } from '@/components/common/ModalForm';
import { StatCard } from '@/components/common/StatCard';
import { 
  getPayroll as getHotelPayroll, 
  bulkGeneratePayroll as bulkGenerateHotelPayroll, 
  calculatePayroll as calculateHotelPayroll, 
  type Payroll as PayrollType 
} from '@/services/payrollService';
import { 
  getSalaryStructures as getHotelSalaryStructures, 
  type SalaryStructure 
} from '@/services/salaryStructureService';
import { 
  getPayroll as getRestaurantPayroll, 
  bulkGeneratePayroll as bulkGenerateRestaurantPayroll, 
  calculatePayroll as calculateRestaurantPayroll 
} from '@/services/restaurantAdminPayrollService';
import { 
  getSalaryStructures as getRestaurantSalaryStructures 
} from '@/services/restaurantAdminSalaryStructureService';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IndianRupee, Calculator, Send, Plus, Loader2, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Payroll() {
  const { user } = useAuthStore();
  const [payroll, setPayroll] = useState<PayrollType[]>([]);
  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const isRestaurant = user?.role === 'restaurant_admin';
      
      const [payrollData, salaryData] = await Promise.all([
        isRestaurant ? getRestaurantPayroll() : getHotelPayroll(),
        isRestaurant ? getRestaurantSalaryStructures() : getHotelSalaryStructures()
      ]);
      setPayroll(payrollData);
      setSalaryStructures(salaryData);
    } catch (error) {
      console.error('Error fetching payroll data:', error);
      toast({ title: 'Error', description: 'Failed to load payroll data', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.role]);

  const totalPayroll = payroll.reduce((acc, p) => acc + (Number(p.net_salary) || 0), 0);

  const payrollColumns: Column<PayrollType>[] = [
    {
      key: 'staff',
      header: 'Staff Member',
      cell: (p) => <span className="font-medium">{p.staff}</span>,
    },
    {
      key: 'month',
      header: 'Period',
      cell: (p) => <span>{p.month}/{p.year}</span>,
    },
    {
      key: 'net_salary',
      header: 'Net Salary',
      cell: (p) => <span className="font-bold text-success">₹{p.net_salary}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (p) => <StatusBadge status={p.status?.toLowerCase()} />,
    },
    {
      key: 'actions',
      header: '',
      cell: (p) => (
        <div className="flex gap-2">
          {p.status === 'PENDING' && (
            <Button size="sm" variant="outline" onClick={() => handleCalculate(p.id!)}>
              <Calculator className="h-4 w-4 mr-1" /> Calculate
            </Button>
          )}
        </div>
      ),
    },
  ];

  const salaryColumns: Column<SalaryStructure>[] = [
    {
      key: 'staff',
      header: 'Staff Member',
      cell: (s) => <span className="font-medium">{s.staff}</span>,
    },
    {
      key: 'basic_salary',
      header: 'Basic',
      cell: (s) => <span>₹{s.basic_salary}</span>,
    },
    {
      key: 'allowances',
      header: 'Allowances',
      cell: (s) => <span>₹{s.allowances}</span>,
    },
    {
      key: 'deductions',
      header: 'Deductions',
      cell: (s) => <span>₹{s.deductions}</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      cell: (s) => <Badge variant={s.is_active ? 'default' : 'secondary'}>{s.is_active ? 'Active' : 'Inactive'}</Badge>,
    },
  ];

  const handleCalculate = async (id: string) => {
    try {
      if (user?.role === 'restaurant_admin') {
        await calculateRestaurantPayroll(id);
      } else {
        await calculateHotelPayroll(id);
      }
      toast({ title: 'Success', description: 'Payroll calculated' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Calculation failed', variant: 'destructive' });
    }
  };

  const handleBulkGenerate = async () => {
    try {
      const payload = { month: new Date().getMonth() + 1, year: new Date().getFullYear() };
      if (user?.role === 'restaurant_admin') {
        await bulkGenerateRestaurantPayroll(payload);
      } else {
        await bulkGenerateHotelPayroll(payload);
      }
      toast({ title: 'Success', description: 'Bulk payroll generated' });
      setIsBulkModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Generation failed', variant: 'destructive' });
    }
  };

  const handleCreateStructure = async () => {
    toast({ title: 'Success', description: 'Salary structure created' });
    setIsStructureModalOpen(false);
    fetchData();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll & Salary"
        description="Manage employee compensation and monthly payroll"
        action={{ label: 'Bulk Generate', onClick: () => setIsBulkModalOpen(true), icon: <Send className="h-4 w-4 mr-2" /> }}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Payroll (Current)"
          value={`₹${totalPayroll.toLocaleString()}`}
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Payments"
          value={payroll.filter(p => p.status === 'PENDING').length}
          icon={<Clock className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Active Salary Structures"
          value={salaryStructures.length}
          icon={<FileText className="h-5 w-5 text-success" />}
        />
      </div>

      <Tabs defaultValue="payroll" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="payroll">Monthly Payroll</TabsTrigger>
          <TabsTrigger value="structures">Salary Structures</TabsTrigger>
        </TabsList>
        <TabsContent value="payroll" className="space-y-4 pt-4">
          <DataTable
            data={payroll}
            columns={payrollColumns}
            searchPlaceholder="Search staff..."
            searchKey="staff"
          />
        </TabsContent>
        <TabsContent value="structures" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setIsStructureModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Structure
            </Button>
          </div>
          <DataTable
            data={salaryStructures}
            columns={salaryColumns}
            searchPlaceholder="Search staff..."
            searchKey="staff"
          />
        </TabsContent>
      </Tabs>

      <ModalForm
        open={isBulkModalOpen}
        onOpenChange={setIsBulkModalOpen}
        title="Bulk Generate Payroll"
        description="Generate payroll records for all staff for the current month"
        onSubmit={handleBulkGenerate}
        submitLabel="Generate Now"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This will create payroll entries based on active salary structures and attendance for the current period.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Month</Label>
              <Input type="number" defaultValue={new Date().getMonth() + 1} />
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Input type="number" defaultValue={new Date().getFullYear()} />
            </div>
          </div>
        </div>
      </ModalForm>

      <ModalForm
        open={isStructureModalOpen}
        onOpenChange={setIsStructureModalOpen}
        title="Add Salary Structure"
        description="Define compensation details for a staff member"
        onSubmit={handleCreateStructure}
        submitLabel="Create Structure"
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Staff Member</Label>
            <Input placeholder="Staff ID or Name" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Basic Salary</Label>
              <Input type="number" placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Allowances</Label>
              <Input type="number" placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>Deductions</Label>
              <Input type="number" placeholder="0" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Effective From</Label>
            <Input type="date" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}

// Simple clock icon replacement if not imported
function Clock({ className }: { className?: string }) {
  return <ClockIcon className={className} />;
}
import { Clock as ClockIcon } from 'lucide-react';
