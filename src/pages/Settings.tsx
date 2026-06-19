import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { 
  Building2, Download,
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  CreditCard, 
  User, 
  Eye, 
  EyeOff,
  Lock,
  Database,
  Mail,
  MessageSquare,
  Smartphone,
  Languages,
  LayoutDashboard,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ChevronRight,
  Settings2,
  Search,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Key,
  BadgeCheck,
  Package,
  Utensils,Calendar ,DollarSign,
  Loader2
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';

type SettingsCategory = 
  | 'hotel' 
  | 'users' 
  | 'rooms' 
  | 'restaurant' 
  | 'payments' 
  | 'notifications' 
  | 'security' 
  | 'backup' 
  | 'preferences';

export default function Settings() {
  const { toast } = useToast();
  const { theme, toggleTheme } = useUIStore();
  const { user } = useAuthStore();
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('hotel');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsGenerateSaving] = useState(false);

  const handleSave = () => {
    setIsGenerateSaving(true);
    setTimeout(() => {
      setIsGenerateSaving(false);
      toast({ title: 'Success', description: 'Configuration saved successfully.' });
    }, 800);
  };

  const handleExportConfig = () => {
    const configData = {
      hotelName: "Grand Palace Luxury Resort",
      gstNumber: "27AAAAA0000A1Z5",
      email: "contact@grandpalace.com",
      phone: "+1 (555) 012-3456",
      website: "https://grandpalace.com",
      address: "123 Elite Avenue, Diamond District, NY 10001",
      currency: "USD",
      timezone: "Eastern Standard Time (EST)",
      notifications: {
        email: true,
        sms: true,
        whatsapp: true,
        push: true
      },
      security: {
        mfaEnabled: false,
        sessionTimeoutMinutes: 30,
        passwordComplexity: "high"
      },
      preferences: {
        theme: theme,
        animationsEnabled: true,
        realtimeUpdatesEnabled: true,
        language: "en",
        dateFormat: "dd-mm-yyyy"
      }
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(configData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `hms_settings_config_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);

    toast({
      title: 'Configuration Exported',
      description: 'System configuration downloaded as JSON file.'
    });
  };

  const SidebarItem = ({ id, label, icon: Icon }: { id: SettingsCategory, label: string, icon: any }) => (
    <button
      onClick={() => setActiveCategory(id)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
        activeCategory === id 
          ? 'bg-primary/10 text-primary shadow-sm border border-primary/10' 
          : 'text-muted-foreground hover:bg-muted/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4" />
        <span className="text-sm font-bold uppercase tracking-widest">{label}</span>
      </div>
      {activeCategory === id && <ChevronRight className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="System Configuration"
        description="Global settings and enterprise management controls"
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportConfig}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Button className="h-9 shadow-lg bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Navigation Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl glassmorphism p-2">
            <div className="p-4 relative">
              <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search settings..." 
                className="pl-10 h-11 bg-muted/30 border-none rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="space-y-1 px-2 pb-2">
              <SidebarItem id="hotel" label="Hotel Profile" icon={Building2} />
              <SidebarItem id="users" label="Users & Roles" icon={User} />
              <SidebarItem id="rooms" label="Room Config" icon={LayoutDashboard} />
              <SidebarItem id="restaurant" label="Restaurant" icon={Utensils} />
              <SidebarItem id="payments" label="Payments & Tax" icon={CreditCard} />
              <Separator className="my-2" />
              <SidebarItem id="notifications" label="Notifications" icon={Bell} />
              <SidebarItem id="security" label="Security" icon={Shield} />
              <SidebarItem id="backup" label="Backup & Data" icon={Database} />
              <SidebarItem id="preferences" label="Preferences" icon={Settings2} />
            </div>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-primary/5 to-primary/10 p-6 rounded-2xl overflow-hidden relative group">
            <div className="relative z-10">
              <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">Need Support?</p>
              <p className="text-sm text-muted-foreground mb-4">Our enterprise support team is available 24/7 for configuration assistance.</p>
              <Button size="sm" className="w-full bg-white hover:bg-white/90 text-primary font-bold shadow-sm">Contact Support</Button>
            </div>
            <BadgeCheck className="absolute -bottom-4 -right-4 h-24 w-24 text-primary/5 group-hover:text-primary/10 transition-all rotate-12" />
          </Card>
        </div>

        {/* Right Content Panel */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeCategory === 'hotel' && (
                <Card className="border-none shadow-xl glassmorphism">
                  <CardHeader>
                    <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                      <Building2 className="text-primary h-5 w-5" /> Hotel Information
                    </CardTitle>
                    <CardDescription>Manage your property's public profile and legal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center gap-6 mb-8">
                      <div className="w-24 h-24 rounded-2xl bg-primary/5 border-2 border-dashed border-primary/20 flex flex-col items-center justify-center text-primary/40 cursor-pointer hover:bg-primary/10 transition-all">
                        <Plus className="h-6 w-6 mb-1" />
                        <span className="text-[10px] font-black uppercase">Logo</span>
                      </div>
                      <div>
                        <h4 className="font-bold mb-1">Property Logo</h4>
                        <p className="text-xs text-muted-foreground mb-3">Upload high-res PNG or SVG. Max 2MB.</p>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="h-8">Upload</Button>
                          <Button variant="ghost" size="sm" className="h-8 text-destructive">Remove</Button>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Hotel Name</Label>
                        <Input defaultValue="Grand Palace Luxury Resort" className="h-11 bg-muted/20" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Registration / GST Number</Label>
                        <Input defaultValue="27AAAAA0000A1Z5" className="h-11 bg-muted/20 font-mono" />
                      </div>
                    </div>
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label>Email</Label>
                        <Input defaultValue="contact@grandpalace.com" className="h-11 bg-muted/20" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Phone</Label>
                        <Input defaultValue="+1 (555) 012-3456" className="h-11 bg-muted/20" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Website</Label>
                        <Input defaultValue="https://grandpalace.com" className="h-11 bg-muted/20" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Business Address</Label>
                      <Input defaultValue="123 Elite Avenue, Diamond District, NY 10001" className="h-11 bg-muted/20" />
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Base Currency</Label>
                        <Select defaultValue="USD">
                          <SelectTrigger className="h-11 bg-muted/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="USD">USD - US Dollar</SelectItem>
                            <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                            <SelectItem value="EUR">EUR - Euro</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Time Zone</Label>
                        <Select defaultValue="est">
                          <SelectTrigger className="h-11 bg-muted/20">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="est">Eastern Standard Time (EST)</SelectItem>
                            <SelectItem value="ist">India Standard Time (IST)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeCategory === 'notifications' && (
                <Card className="border-none shadow-xl glassmorphism">
                  <CardHeader>
                    <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                      <Bell className="text-primary h-5 w-5" /> Communication Channels
                    </CardTitle>
                    <CardDescription>Configure how the system interacts with staff and guests</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="space-y-6">
                      {[
                        { id: 'email', label: 'Email Notifications', desc: 'Critical system alerts and automated reports', icon: Mail },
                        { id: 'sms', label: 'SMS Gateway', desc: 'Guest booking confirmations and OTPs', icon: Smartphone },
                        { id: 'whatsapp', label: 'WhatsApp Business', desc: 'Direct guest messaging and concierge', icon: MessageSquare },
                        { id: 'push', label: 'Mobile Push', desc: 'Internal staff task assignments', icon: Smartphone },
                      ].map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-muted-foreground/5 hover:border-primary/20 transition-all group">
                          <div className="flex items-center gap-4">
                            <div className="p-2 rounded-xl bg-background shadow-sm group-hover:bg-primary/5 transition-colors">
                              <item.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            <div>
                              <p className="font-bold text-sm uppercase tracking-tight">{item.label}</p>
                              <p className="text-xs text-muted-foreground">{item.desc}</p>
                            </div>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      ))}
                    </div>

                    <Separator />
                    
                    <div className="space-y-4">
                      <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Advanced Settings</h4>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Button variant="outline" className="h-12 justify-between px-4 rounded-xl font-bold text-xs uppercase tracking-widest">
                          <span className="flex items-center gap-2"><FileCode className="h-4 w-4" /> Email Templates</span>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" className="h-12 justify-between px-4 rounded-xl font-bold text-xs uppercase tracking-widest">
                          <span className="flex items-center gap-2"><Key className="h-4 w-4" /> API Webhooks</span>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeCategory === 'security' && (
                <Card className="border-none shadow-xl glassmorphism">
                  <CardHeader>
                    <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                      <Shield className="text-primary h-5 w-5" /> Access & Security
                    </CardTitle>
                    <CardDescription>Enterprise-grade security controls and audit logs</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6">
                      <div className="flex items-center justify-between p-6 rounded-2xl bg-slate-950 text-white shadow-2xl relative overflow-hidden">
                        <div className="relative z-10">
                          <p className="text-xs font-black uppercase tracking-widest text-primary/80 mb-2">Multi-Factor Authentication</p>
                          <h4 className="text-lg font-bold mb-1">Secure your organization</h4>
                          <p className="text-xs text-slate-400 max-w-md">Require all staff members to use an authenticator app or hardware key to access the HMS.</p>
                        </div>
                        <Switch className="data-[state=checked]:bg-primary" />
                        <Lock className="absolute -bottom-6 -right-6 h-32 w-32 text-white/5 -rotate-12" />
                      </div>

                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="p-4 rounded-2xl border bg-muted/20 space-y-4">
                          <Label className="font-bold text-sm">Session Timeout</Label>
                          <Select defaultValue="30">
                            <SelectTrigger className="bg-background border-none shadow-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="15">15 Minutes</SelectItem>
                              <SelectItem value="30">30 Minutes</SelectItem>
                              <SelectItem value="60">1 Hour</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Auto-logout after inactivity</p>
                        </div>
                        <div className="p-4 rounded-2xl border bg-muted/20 space-y-4">
                          <Label className="font-bold text-sm">Password Complexity</Label>
                          <Select defaultValue="high">
                            <SelectTrigger className="bg-background border-none shadow-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="standard">Standard (8 char)</SelectItem>
                              <SelectItem value="high">High (12 char + Special)</SelectItem>
                              <SelectItem value="enterprise">Enterprise (Biometric)</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Enforce strict credentials</p>
                        </div>
                      </div>
                    </div>

                    <Separator />
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Recent Security Activity</h4>
                        <Button variant="link" className="text-[10px] uppercase font-bold tracking-widest">View Full Audit Log</Button>
                      </div>
                      <div className="space-y-3">
                        {[
                          { event: 'Root password changed', user: 'Admin (ID: 001)', time: '2 hours ago', status: 'success' },
                          { event: 'Failed login attempt', user: 'Unknown IP (192.168.1.1)', time: '5 hours ago', status: 'alert' },
                          { event: 'Backup restoration initiated', user: 'System Auto', time: '1 day ago', status: 'info' },
                        ].map((log, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs p-3 rounded-xl border border-muted-foreground/10 bg-muted/5">
                            <div className="flex items-center gap-3">
                              {log.status === 'alert' ? <AlertCircle className="h-4 w-4 text-rose-500" /> : <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                              <span className="font-bold uppercase tracking-tight">{log.event}</span>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-muted-foreground">{log.user}</p>
                              <p className="text-[10px] text-slate-400">{log.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeCategory === 'preferences' && (
                <Card className="border-none shadow-xl glassmorphism">
                  <CardHeader>
                    <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                      <Settings2 className="text-primary h-5 w-5" /> System Preferences
                    </CardTitle>
                    <CardDescription>Customize the look and feel of your enterprise dashboard</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="grid gap-8 md:grid-cols-2">
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-sm font-bold uppercase tracking-tight">Dark Mode Interface</Label>
                            <p className="text-xs text-muted-foreground">Switch between light and dark themes</p>
                          </div>
                          <Switch 
                            checked={theme === 'dark'} 
                            onCheckedChange={toggleTheme} 
                            className="data-[state=checked]:bg-primary"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-sm font-bold uppercase tracking-tight">Smooth Animations</Label>
                            <p className="text-xs text-muted-foreground">Enable modern UI transitions</p>
                          </div>
                          <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label className="text-sm font-bold uppercase tracking-tight">Real-time Updates</Label>
                            <p className="text-xs text-muted-foreground">Auto-refresh dashboard metrics</p>
                          </div>
                          <Switch defaultChecked className="data-[state=checked]:bg-blue-500" />
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2 text-[10px] uppercase font-black text-muted-foreground"><Languages className="h-3 w-3" /> System Language</Label>
                          <Select defaultValue="en">
                            <SelectTrigger className="h-11 bg-muted/20 border-none rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en">English (United States)</SelectItem>
                              <SelectItem value="fr">Français (French)</SelectItem>
                              <SelectItem value="es">Español (Spanish)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2 text-[10px] uppercase font-black text-muted-foreground"><Calendar className="h-3 w-3" /> Date Format</Label>
                          <Select defaultValue="dd-mm-yyyy">
                            <SelectTrigger className="h-11 bg-muted/20 border-none rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dd-mm-yyyy">DD-MM-YYYY</SelectItem>
                              <SelectItem value="mm-dd-yyyy">MM-DD-YYYY</SelectItem>
                              <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    <Separator />
                    
                    <div className="space-y-4">
                      <Label className="text-[10px] uppercase font-black text-muted-foreground block mb-2">Default Startup Dashboard</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { id: 'op', label: 'Operations', icon: LayoutDashboard },
                          { id: 'fi', label: 'Financials', icon: DollarSign },
                          { id: 'in', label: 'Inventory', icon: Package },
                          { id: 're', label: 'Restaurant', icon: Utensils },
                        ].map((dash) => (
                          <div key={dash.id} className="p-4 rounded-2xl border border-muted-foreground/10 bg-muted/5 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all text-center group">
                            <dash.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-primary">{dash.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Placeholder for other modules */}
              {!['hotel', 'notifications', 'security', 'preferences'].includes(activeCategory) && (
                <Card className="border-none shadow-xl glassmorphism min-h-[400px] flex items-center justify-center">
                  <CardContent className="text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <Settings2 className="h-8 w-8 text-primary/40" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight">{activeCategory.replace(/^\w/, c => c.toUpperCase())} Settings</h3>
                      <p className="text-sm text-muted-foreground">This module configuration panel is currently being optimized.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setActiveCategory('hotel')}>Return to Profile</Button>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
