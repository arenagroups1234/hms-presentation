import { StatCard } from '@/components/common/StatCard';
import { 
  BedDouble, 
  LogIn, 
  LogOut, 
  CalendarCheck,
  AlertCircle,
  Plus
} from 'lucide-react';
import { mockDashboardStats } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { ModalForm } from '@/components/common/ModalForm';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockRooms, mockGuests } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReceptionistDashboard() {
  const stats = mockDashboardStats;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const handleSubmit = () => {
    toast({ title: 'Booking created successfully' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Quick Summary</h2>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Booking
        </Button> 
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Available Rooms"
          value={stats.availableRooms}
          icon={<BedDouble className="h-5 w-5 text-success" />}
          variant="success"
        />
        <StatCard
          title="Today Check-ins"
          value={stats.todayCheckIns}
          icon={<LogIn className="h-5 w-5 text-info" />}
          variant="info"
        />
        <StatCard
          title="Today Check-outs"
          value={stats.todayCheckOuts}
          icon={<LogOut className="h-5 w-5 text-warning" />}
          variant="warning"
        />
        <StatCard
          title="Today Total Bookings"
          value={stats.todayCheckIns + 5}
          icon={<CalendarCheck className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Pending Payments"
          value={`₹${stats.pendingPayments.toLocaleString()}`}
          icon={<AlertCircle className="h-5 w-5 text-destructive" />}
        />
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Quick Reservation"
        description="Create a new guest booking"
        onSubmit={handleSubmit}
        submitLabel="Create Booking"
        size="lg"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Guest</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select guest" />
                </SelectTrigger>
                <SelectContent>
                  {mockGuests.map((guest) => (
                    <SelectItem key={guest.id} value={guest.id}>
                      {guest.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {mockRooms
                    .filter((r) => r.status === 'available')
                    .map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        Room {room.number} - {room.type} (₹{room.price}/night)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Check-in Date</Label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <Label>Check-out Date</Label>
              <Input type="date" />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
