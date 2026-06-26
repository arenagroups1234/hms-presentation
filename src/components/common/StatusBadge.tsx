import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusType = 
  | 'success' | 'warning' | 'error' | 'info' | 'default'
  | 'available' | 'occupied' | 'maintenance' | 'reserved' | 'cleaning'
  | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'pending' | 'no_show'
  | 'paid' | 'partial' | 'refunded'
  | 'active' | 'inactive' | 'on_leave' | 'terminated'
  | 'approved' | 'delivered'
  | 'in_progress' | 'completed'
  | 'preparing' | 'ready' | 'served'
  | 'present' | 'absent' | 'late'
  | 'initialize' | 'expired';

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  // Generic
  success: { label: 'Success', className: 'bg-success/10 text-success border-success/20' },
  warning: { label: 'Warning', className: 'bg-warning/10 text-warning border-warning/20' },
  error: { label: 'Error', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  info: { label: 'Info', className: 'bg-info/10 text-info border-info/20' },
  default: { label: 'Default', className: 'bg-muted text-muted-foreground border-border' },
  initialize: { label: 'Initialize', className: 'bg-info/10 text-info border-info/20' },
  expired: { label: 'Expired', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  
  // Room Status
  available: { label: 'Available', className: 'bg-success/10 text-success border-success/20' },
  occupied: { label: 'Occupied', className: 'bg-primary/10 text-primary border-primary/20' },
  maintenance: { label: 'Maintenance', className: 'bg-warning/10 text-warning border-warning/20' },
  reserved: { label: 'Reserved', className: 'bg-info/10 text-info border-info/20' },
  cleaning: { label: 'Cleaning', className: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800' },
  
  // Booking Status
  confirmed: { label: 'Confirmed', className: 'bg-success/10 text-success border-success/20' },
  checked_in: { label: 'Checked In', className: 'bg-primary/10 text-primary border-primary/20' },
  checked_out: { label: 'Checked Out', className: 'bg-muted text-muted-foreground border-border' },
  cancelled: { label: 'Cancelled', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  pending: { label: 'Pending', className: 'bg-warning/10 text-warning border-warning/20' },
  no_show: { label: 'No Show', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  
  // Payment Status
  paid: { label: 'Paid', className: 'bg-success/10 text-success border-success/20' },
  partial: { label: 'Partial', className: 'bg-warning/10 text-warning border-warning/20' },
  refunded: { label: 'Refunded', className: 'bg-info/10 text-info border-info/20' },
  
  // Staff Status
  active: { label: 'Active', className: 'bg-success/10 text-success border-success/20' },
  inactive: { label: 'Inactive', className: 'bg-muted text-muted-foreground border-border' },
  on_leave: { label: 'On Leave', className: 'bg-warning/10 text-warning border-warning/20' },
  terminated: { label: 'Terminated', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  
  // PO Status
  approved: { label: 'Approved', className: 'bg-success/10 text-success border-success/20' },
  delivered: { label: 'Delivered', className: 'bg-primary/10 text-primary border-primary/20' },
  
  // Task Status
  in_progress: { label: 'In Progress', className: 'bg-info/10 text-info border-info/20' },
  completed: { label: 'Completed', className: 'bg-success/10 text-success border-success/20' },
  
  // Order Status
  preparing: { label: 'Preparing', className: 'bg-warning/10 text-warning border-warning/20' },
  ready: { label: 'Ready', className: 'bg-success/10 text-success border-success/20' },
  served: { label: 'Served', className: 'bg-info/10 text-info border-info/20' },
  
  // Attendance Status
  present: { label: 'Present', className: 'bg-success/10 text-success border-success/20' },
  absent: { label: 'Absent', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  late: { label: 'Late', className: 'bg-warning/10 text-warning border-warning/20' },
};

interface StatusBadgeProps {
  status: StatusType;
  customLabel?: string;
  className?: string;
}

export function StatusBadge({ status, customLabel, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.default;
  
  return (
    <Badge 
      variant="outline" 
      className={cn(
        'font-medium border',
        config.className,
        className
      )}
    >
      {customLabel || config.label}
    </Badge>
  );
}