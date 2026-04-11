import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { mockRooms } from '@/data/mockData';
import { BedDouble, CheckCircle2, AlertCircle, Clock, Construction } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function RoomStatus() {
  const stats = {
    available: mockRooms.filter(r => r.status === 'available').length,
    occupied: mockRooms.filter(r => r.status === 'occupied').length,
    cleaning: mockRooms.filter(r => r.status === 'cleaning').length,
    maintenance: mockRooms.filter(r => r.status === 'maintenance').length,
  };

  const occupancyRate = (stats.occupied / mockRooms.length) * 100;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Room Status"
        description="Monitor current room conditions and occupancy"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-success/5 border-success/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-success">Available</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.available}</div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">Occupied</CardTitle>
            <BedDouble className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.occupied}</div>
          </CardContent>
        </Card>
        <Card className="bg-warning/5 border-warning/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-warning">Cleaning</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stats.cleaning}</div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Maintenance</CardTitle>
            <Construction className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.maintenance}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Overall Occupancy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{stats.occupied} of {mockRooms.length} rooms occupied</span>
              <span className="font-bold">{occupancyRate.toFixed(1)}%</span>
            </div>
            <Progress value={occupancyRate} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {mockRooms.map((room) => (
          <Card key={room.id} className="overflow-hidden border-none shadow-sm bg-muted/30">
            <div className={cn(
              "h-1",
              room.status === 'available' && "bg-success",
              room.status === 'occupied' && "bg-primary",
              room.status === 'cleaning' && "bg-warning",
              room.status === 'maintenance' && "bg-destructive",
              room.status === 'reserved' && "bg-info"
            )} />
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">Room {room.number}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{room.type} • Floor {room.floor}</p>
                </div>
                <StatusBadge status={room.status} />
              </div>
              <div className="flex gap-1 flex-wrap mt-3">
                {room.amenities.slice(0, 3).map(amenity => (
                  <span key={amenity} className="text-[10px] bg-background px-1.5 py-0.5 rounded border">
                    {amenity}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Helper for cn (ensure it's available or use a simple alternative)
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
