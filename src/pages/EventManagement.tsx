import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  CalendarCheck, Plus, Image as ImageIcon, Users, MapPin, 
  Calendar, Clock, MoreVertical, Edit2, Trash2, Eye,
  CheckCircle2, PlayCircle, AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { getEvents, createEvent, deleteEvent } from '@/services/eventService';
import { HotelEvent } from '@/types';
import { useToast } from '@/hooks/use-toast';

const EventManagement = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState<HotelEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('All');
  const [dateTime, setDateTime] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      const data = await getEvents();
      setEvents(data);
      setLoading(false);
    };
    fetchEvents();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dateTime || !location) {
      toast({ title: "Validation Error", description: "Please fill in all mandatory fields", variant: "destructive" });
      return;
    }
    setIsCreating(true);
    try {
      const newEvent = await createEvent({ 
        title, 
        audience: [audience], 
        dateTime, 
        location, 
        description,
        banner: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&auto=format&fit=crop&q=60'
      });
      setEvents([newEvent, ...events]);
      setTitle('');
      setDateTime('');
      setLocation('');
      setDescription('');
      toast({ title: "Event Created!", description: "Your event has been scheduled and notifications sent." });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteEvent(id);
    setEvents(events.filter(e => e.id !== id));
    toast({ title: "Deleted", description: "Event has been removed." });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming': return <Badge className="bg-blue-500"><Clock className="w-3 h-3 mr-1" /> Upcoming</Badge>;
      case 'ongoing': return <Badge className="bg-emerald-500"><PlayCircle className="w-3 h-3 mr-1" /> Ongoing</Badge>;
      case 'completed': return <Badge className="bg-slate-500"><CheckCircle2 className="w-3 h-3 mr-1" /> Completed</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen">
      <PageHeader 
        title="Event Management" 
        description="Design, schedule, and broadcast corporate and social events"
        icon={CalendarCheck}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Event Creation Form */}
        <Card className="xl:col-span-5 border-none shadow-2xl bg-white/80 backdrop-blur-lg overflow-hidden h-fit sticky top-6">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-purple-600" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-6 h-6 text-blue-600" /> Create New Event
            </CardTitle>
            <CardDescription>Fill in the details to announce a new event to your audience.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateEvent} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Event Title</label>
                <Input 
                  placeholder="e.g., Annual Staff Gala 2024" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-white/50 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Audience</label>
                  <Select value={audience} onValueChange={setAudience}>
                    <SelectTrigger className="bg-white/50 border-slate-200">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">Everyone</SelectItem>
                      <SelectItem value="Guests">Guests Only</SelectItem>
                      <SelectItem value="Staff">Staff Only</SelectItem>
                      <SelectItem value="Management">Management</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input 
                      placeholder="e.g., Grand Ballroom" 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="pl-9 bg-white/50 border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Date & Time</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input 
                    type="datetime-local" 
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="pl-9 bg-white/50 border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Event Banner</label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
                  <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 group-hover:bg-blue-100">
                    <ImageIcon className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">Drag and drop or click to upload</p>
                  <p className="text-xs text-slate-400 mt-1">Recommended size: 1200x400px</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Description</label>
                <Textarea 
                  placeholder="What is this event about?" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="bg-white/50 border-slate-200 focus:border-blue-500"
                />
              </div>

              <Button 
                type="submit" 
                disabled={isCreating}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg shadow-xl shadow-blue-200 transition-all active:scale-[0.98]"
              >
                {isCreating ? 'Creating...' : 'Launch Event'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Event List / Gallery */}
        <div className="xl:col-span-7 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-purple-600" /> Event Gallery
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-white shadow-sm">Upcoming</Button>
              <Button variant="ghost" size="sm" className="text-slate-500">Past</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.id} className="group border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden hover:shadow-2xl transition-all duration-300">
                <div className="relative h-40 overflow-hidden">
                  <img 
                    src={event.banner} 
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute top-3 left-3">
                    {getStatusBadge(event.status)}
                  </div>
                  <div className="absolute top-3 right-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-md">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Edit2 className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem><Eye className="w-4 h-4 mr-2" /> View Details</DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDelete(event.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {event.title}
                  </h4>
                  <div className="space-y-1">
                    <div className="flex items-center text-xs text-slate-500 gap-2">
                      <Calendar className="w-3 h-3" /> {new Date(event.dateTime).toLocaleDateString()}
                      <Clock className="w-3 h-3 ml-2" /> {new Date(event.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center text-xs text-slate-500 gap-2">
                      <MapPin className="w-3 h-3" /> {event.location}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase">{event.audience.join(', ')}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="h-8 text-xs font-bold text-blue-600 hover:bg-blue-50">
                      Manage <Plus className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {events.length === 0 && (
            <div className="text-center py-20 bg-white/40 rounded-3xl border-2 border-dashed border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">No events scheduled yet.</p>
              <Button variant="link" className="text-blue-600">Schedule your first event</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventManagement;
