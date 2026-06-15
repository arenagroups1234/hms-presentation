import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { 
  Users, Plus, Search, Filter, Eye, Edit2, Trash2, 
  Phone, Mail, Globe, Star, MapPin, Calendar, 
  Download, Printer, History, CreditCard, ChevronRight,
  UserCheck, UserMinus, UserPlus, ShieldCheck, Info,
  TrendingUp, ArrowUpRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/common/DataTable';
import { getGuests, deleteGuest } from '@/services/hotelAdminGuestService';
import { Guest } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const GuestsPage = () => {
  const { toast } = useToast();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchGuests = async () => {
      setLoading(true);
      try {
        const data = await getGuests();
        setGuests(data);
      } finally {
        setLoading(false);
      }
    };
    fetchGuests();
  }, []);

  const filteredGuests = useMemo(() => {
    return guests.filter(guest => {
      const matchesSearch = 
        guest.name.toLowerCase().includes(search.toLowerCase()) || 
        guest.email.toLowerCase().includes(search.toLowerCase()) ||
        guest.phone.includes(search);
      
      const matchesType = typeFilter === 'all' || 
                         (typeFilter === 'vip' ? guest.vipStatus : !guest.vipStatus);
      
      return matchesSearch && matchesType;
    });
  }, [guests, search, typeFilter]);

  const columns = useMemo(() => [
    { 
      key: 'name', 
      header: 'Guest Profile', 
      cell: (item: Guest) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-white shadow-md">
            <AvatarImage src={`https://i.pravatar.cc/150?u=${item.id}`} />
            <AvatarFallback className="bg-blue-100 text-blue-600 font-bold">
              {item.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-extrabold text-slate-800 flex items-center gap-1.5 uppercase text-sm">
              {item.name}
              {item.vipStatus && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />}
            </div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
               <Globe className="w-2.5 h-2.5" /> {item.nationality}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'contact', 
      header: 'Communication', 
      cell: (item: Guest) => (
        <div className="flex flex-col gap-0.5">
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> {item.phone}
           </div>
           <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Mail className="w-3.5 h-3.5 text-slate-400" /> {item.email}
           </div>
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'DNA & Loyalty', 
      cell: (item: Guest) => (
        <div className="flex flex-col gap-1">
           <Badge variant="outline" className={`text-[9px] font-black border-none p-0 ${item.vipStatus ? 'text-yellow-600' : 'text-slate-400'}`}>
              {item.vipStatus ? 'PREMIUM VIP' : 'REGULAR MEMBER'}
           </Badge>
           <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500">
              <History className="w-3 h-3" /> {item.totalBookings} STAYS
           </div>
        </div>
      )
    },
    { 
      key: 'totalSpent', 
      header: 'Revenue Contribution', 
      cell: (item: Guest) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-900">₹{item.totalSpent.toLocaleString()}</span>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">LTV Peak</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Control Console',
      cell: (item: Guest) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all hover:scale-110"><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-600 hover:bg-slate-50 rounded-xl transition-all hover:scale-110"><Printer className="w-4 h-4" /></Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl transition-all hover:scale-110"
            onClick={() => handleDelete(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ], [guests]);

  const handleDelete = async (id: string) => {
    await deleteGuest(id);
    setGuests(guests.filter(g => g.id !== id));
    toast({ title: "Guest Profile Archived", description: "All historical data preserved in archives." });
  };

  if (loading) return <div className="p-12 flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" /></div>;

  return (
    <div className="p-6 space-y-8 bg-slate-50/50 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40 p-8 rounded-[2.5rem] border border-white shadow-2xl backdrop-blur-xl">
        <PageHeader 
          title="Guest Management" 
          description="Centralized intelligence for guest profiles, stay history, and loyalty recognition."
          icon={Users}
          className="p-0 border-none bg-transparent"
        />
        <div className="flex flex-wrap gap-4">
          <Button className="h-14 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-lg font-black shadow-xl shadow-blue-200 rounded-2xl transition-all active:scale-[0.98]">
            <Plus className="w-6 h-6 mr-2" /> Add Guest
          </Button>
          <Button variant="outline" className="h-14 px-8 bg-white border-2 border-slate-200 hover:border-blue-500 hover:text-blue-600 text-lg font-black shadow-lg rounded-2xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Guest Intelligence Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Database', value: guests.length, icon: Users, color: 'blue' },
          { label: 'In-House Guests', value: 156, icon: UserCheck, color: 'emerald' },
          { label: 'VIP Members', value: guests.filter(g => g.vipStatus).length, icon: Star, color: 'indigo' },
          { label: 'New This Month', value: 42, icon: UserPlus, color: 'amber' },
          { label: 'Check-Outs Today', value: 18, icon: UserMinus, color: 'slate' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden group hover:shadow-2xl transition-all duration-300">
             <CardContent className="p-5">
                <div className={`p-2 w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                   <stat.icon className={`w-5 h-5 text-slate-600`} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                   <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
                   <span className="text-[10px] font-black text-slate-300">ACT.</span>
                </div>
                <Progress value={(stat.value / (guests.length * 2)) * 100} className="h-1 mt-3" />
             </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md border-2 border-white p-1.5 rounded-2xl shadow-xl overflow-x-auto no-scrollbar">
              <Button 
                variant={typeFilter === 'all' ? 'default' : 'ghost'} 
                onClick={() => setTypeFilter('all')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'all' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                All Profiles
              </Button>
              <Button 
                variant={typeFilter === 'vip' ? 'default' : 'ghost'} 
                onClick={() => setTypeFilter('vip')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'vip' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                VIP ONLY
              </Button>
              <Button 
                variant={typeFilter === 'regular' ? 'default' : 'ghost'} 
                onClick={() => setTypeFilter('regular')}
                className={`rounded-xl px-6 font-black text-[10px] uppercase tracking-widest h-10 ${typeFilter === 'regular' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500'}`}
              >
                REGULAR
              </Button>
            </div>

            <div className="flex items-center gap-3">
               <div className="relative group">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input 
                    placeholder="Search by Name, Email or Phone..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-12 h-12 w-80 bg-white border-2 border-white rounded-2xl shadow-xl focus:border-blue-500 transition-all font-bold" 
                  />
               </div>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Filter className="w-5 h-5" /></Button>
               <Button variant="outline" className="h-12 w-12 bg-white border-2 border-white rounded-2xl shadow-xl"><Printer className="w-5 h-5" /></Button>
            </div>
         </div>

         <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] bg-white/70 backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
            <CardContent className="p-0">
                <DataTable 
                  columns={columns}
                  data={filteredGuests}
                  searchPlaceholder="Live profile filter..."
                />
            </CardContent>
         </Card>
      </div>

      {/* Guest Insights Module */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-[2.5rem] overflow-hidden group">
            <CardContent className="p-10 relative">
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500"><TrendingUp className="w-32 h-32" /></div>
               <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10"><ShieldCheck className="w-6 h-6 text-blue-400" /></div>
                  <div>
                     <h4 className="font-black text-lg uppercase tracking-tighter">Loyalty Performance</h4>
                     <p className="text-xs text-slate-400 font-bold tracking-widest">LOYALTY PROGRAM V2.0</p>
                  </div>
               </div>
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                     <div className="space-y-1">
                        <span className="text-4xl font-black italic">84%</span>
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                           <ArrowUpRight className="w-3 h-3" /> Retention rate is up
                        </p>
                     </div>
                     <div className="text-right">
                        <span className="text-xs font-black text-slate-400 block uppercase mb-1">Active VIPs</span>
                        <span className="text-xl font-bold">128 Profiles</span>
                     </div>
                  </div>
               </div>
            </CardContent>
         </Card>

         <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden group">
            <CardContent className="p-10 flex flex-col justify-between h-full">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                     <div className="p-3 bg-amber-50 rounded-2xl"><Info className="w-6 h-6 text-amber-600" /></div>
                     <h4 className="font-black text-lg text-slate-800 uppercase tracking-tighter">Member Alerts</h4>
                  </div>
                  <Badge className="bg-amber-100 text-amber-600 border-none px-3 font-black text-[10px]">2 ACTION REQUIRED</Badge>
               </div>
               <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-white shadow-sm flex items-center gap-4 group-hover:bg-slate-100 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                     <p className="text-xs font-bold text-slate-600">5 VIP guests arriving in the next 48 hours. Pre-arrival suite inspections scheduled.</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-white shadow-sm flex items-center gap-4 group-hover:bg-slate-100 transition-colors">
                     <div className="w-2 h-2 rounded-full bg-emerald-500" />
                     <p className="text-xs font-bold text-slate-600">3 Members qualified for 'Elite' tier status today.</p>
                  </div>
               </div>
               <Button variant="link" className="text-blue-600 font-black uppercase text-[10px] tracking-widest mt-6 p-0 h-auto">Launch Loyalty Console <ChevronRight className="w-3 h-3 ml-1" /></Button>
            </CardContent>
         </Card>
      </div>
    </div>
  );
};

export default GuestsPage;
