import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { getRooms, type Room } from '@/services/roomService';
import { BedDouble, CheckCircle2, Clock, Construction, Loader2, Map as MapIcon, Layers } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function RoomStatus() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'grid' | 'floor'>('floor');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await getRooms();
        setRooms(data);
      } catch (error) {
        console.error('Error fetching rooms:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const stats = {
    available: rooms.filter(r => r.status?.toUpperCase() === 'AVAILABLE').length,
    occupied: rooms.filter(r => r.status?.toUpperCase() === 'OCCUPIED').length,
    cleaning: rooms.filter(r => r.status?.toUpperCase() === 'CLEANING').length,
    maintenance: rooms.filter(r => r.status?.toUpperCase() === 'MAINTENANCE').length,
  };

  const occupancyRate = rooms.length > 0 ? (stats.occupied / rooms.length) * 100 : 0;

  const roomsByFloor = useMemo(() => {
    const grouped: Record<string, Room[]> = {};
    rooms.forEach(room => {
      const floor = room.floor || '1';
      if (!grouped[floor]) grouped[floor] = [];
      grouped[floor].push(room);
    });
    // Sort floors numerically
    return Object.keys(grouped).sort((a, b) => Number(a) - Number(b)).map(floor => ({
      floor,
      rooms: grouped[floor].sort((a, b) => Number(a.room_number) - Number(b.room_number))
    }));
  }, [rooms]);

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
              <span>{stats.occupied} of {rooms.length} rooms occupied</span>
              <span className="font-bold">{occupancyRate.toFixed(1)}%</span>
            </div>
            <Progress value={occupancyRate} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
        <TabsList>
          <TabsTrigger value="floor" className="flex items-center gap-2">
            <Layers className="h-4 w-4" /> Floor Wise
          </TabsTrigger>
          <TabsTrigger value="grid" className="flex items-center gap-2">
            <MapIcon className="h-4 w-4" /> All Rooms
          </TabsTrigger>
        </TabsList>

        <TabsContent value="floor" className="space-y-8 mt-6">
          {roomsByFloor.map(({ floor, rooms }) => (
            <div key={floor} className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">F{floor}</span>
                Floor {floor}
              </h3>
              <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
                {rooms.map((room) => (
                  <Card key={room.id} className="overflow-hidden border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className={cn(
                      "h-1.5",
                      room.status?.toUpperCase() === 'AVAILABLE' && "bg-success",
                      room.status?.toUpperCase() === 'OCCUPIED' && "bg-primary",
                      room.status?.toUpperCase() === 'CLEANING' && "bg-warning",
                      room.status?.toUpperCase() === 'MAINTENANCE' && "bg-destructive"
                    )} />
                    <CardContent className="p-3">
                      <div className="text-center space-y-1">
                        <p className="text-xs text-muted-foreground font-medium uppercase">{room.room_type}</p>
                        <h4 className="font-bold text-xl">{room.room_number}</h4>
                        <div className="flex justify-center pt-1">
                          <StatusBadge status={room.status?.toLowerCase()} size="sm" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="grid" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {rooms.map((room) => (
              <Card key={room.id} className="overflow-hidden border-none shadow-sm bg-muted/30">
                <div className={cn(
                  "h-1",
                  room.status?.toUpperCase() === 'AVAILABLE' && "bg-success",
                  room.status?.toUpperCase() === 'OCCUPIED' && "bg-primary",
                  room.status?.toUpperCase() === 'CLEANING' && "bg-warning",
                  room.status?.toUpperCase() === 'MAINTENANCE' && "bg-destructive"
                )} />
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">Room {room.room_number}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{room.room_type} • Floor {room.floor}</p>
                    </div>
                    <StatusBadge status={room.status?.toLowerCase()} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
