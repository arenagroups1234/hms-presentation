import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, Pencil, Trash2, Search, Loader2, UserCog, Mail, Phone, ShieldCheck, 
  ChevronLeft, ChevronRight, UserCircle2
} from "lucide-react";
import { ModalForm } from "@/components/common/ModalForm";
import { Switch } from "@/components/ui/switch";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { getUsers, createUser, updateUser, deleteUser, User } from "@/services/userService";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const ITEMS_PER_PAGE = 10;

export default function UsersManagement() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formState, setFormState] = useState<Partial<User>>({
    name: "",
    email: "",
    mobile: "",
    is_active: true,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      toast({ title: "Failed to load users", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = (u.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || 
                            (statusFilter === "active" && u.is_active) || 
                            (statusFilter === "inactive" && !u.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [users, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const handleOpenModal = (user?: User) => {
    setFormErrors({});
    if (user) {
      setEditingUser(user);
      setFormState({ ...user });
    } else {
      setEditingUser(null);
      setFormState({ name: "", email: "", mobile: "", is_active: true });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formState.name) {
      newErrors.name = 'Full Name is required';
    } else if (formState.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formState.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(formState.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formState.mobile) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formState.mobile)) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits';
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast({ title: 'Validation Error', description: firstError, variant: 'destructive' });
      return;
    }

    setFormErrors({});
    try {
      setIsSubmitting(true);
      if (editingUser?.id) {
        await updateUser(editingUser.id, formState);
        toast({ title: "User updated successfully" });
      } else {
        await createUser(formState);
        toast({ title: "User created successfully" });
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (error: any) {
      toast({ 
        title: "Operation failed", 
        description: error.response?.data?.detail || "Check your input", 
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await deleteUser(id);
        toast({ title: "User deleted" });
        fetchUsers();
      } catch (error) {
        toast({ title: "Delete failed", variant: "destructive" });
      }
    }
  };

  const toggleUserStatus = async (user: User) => {
    if (!user.id) return;
    try {
      await updateUser(user.id, { is_active: !user.is_active });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u));
      toast({ title: `User ${!user.is_active ? 'Enabled' : 'Disabled'}` });
    } catch (error) {
      toast({ title: "Status update failed", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 p-0 sm:p-2  bg-blue-100 dark:bg-slate-950/50 min-h-screen animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 bg-white p-4 rounded-xl border-b border-slate-100">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">USER CONTROL PANEL</h1>
          <p className="text-slate-500 font-medium text-lg">Manage access levels and system permissions for all platform users.</p>
        </div>
        <Button
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white h-14 px-8 rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all active:scale-95"
        >
          <Plus className="mr-2 h-6 w-6" />
          Add New User
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 p-4">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Search & Filter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Identity Search</Label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input
                    placeholder="Name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-12 pl-12 rounded-xl border-slate-100 bg-white focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden bg-white p-6">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                <p className="text-indigo-600 dark:text-indigo-400 font-black text-2xl">{users.length}</p>
                <p className="text-indigo-400 dark:text-indigo-500 text-xs font-bold uppercase tracking-wider mt-1">Total Users</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800">
                <p className="text-emerald-600 dark:text-emerald-400 font-black text-2xl">{users.filter(u => u.is_active).length}</p>
                <p className="text-emerald-400 dark:text-emerald-500 text-xs font-bold uppercase tracking-wider mt-1">Active Accounts</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex p-1 bg-white rounded-xl gap-1">
              {[
                { id: 'all', label: 'All Users', count: users.length },
                { id: 'active', label: 'Active', count: users.filter(u => u.is_active).length },
                { id: 'inactive', label: 'Inactive', count: users.filter(u => !u.is_active).length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                    statusFilter === tab.id 
                      ? "bg-white text-indigo-600 shadow-sm border border-slate-100" 
                      : "text-slate-400 hover:text-slate-600 hover:bg-white"
                  )}
                >
                  {tab.label}
                  <span className={cn(
                    "px-1.5 py-0.5 rounded-md text-[9px] font-bold",
                    statusFilter === tab.id ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"
                  )}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-20 bg-white">
                  <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-20 space-y-4 bg-white">
                   <UserCircle2 className="h-12 w-12 text-slate-200 mx-auto" />
                   <p className="text-slate-400 font-bold">No users found matching your criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-white border-b border-slate-100 hover:bg-white">
                        <TableHead className="py-6 px-8 text-[11px] font-black uppercase tracking-widest text-slate-400">User Identity</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Contact</TableHead>
                        <TableHead className="py-6 text-[11px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                        <TableHead className="py-6 px-8 text-right text-[11px] font-black uppercase tracking-widest text-slate-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="bg-white">
                      {paginatedUsers.map((user) => (
                        <TableRow key={user.id} className="group hover:bg-white transition-all border-b border-slate-50 last:border-none bg-white">
                          <TableCell className="py-6 px-8 bg-white">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-white border border-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-400 text-lg group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {user.name?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <p className="font-black text-foreground leading-none mb-1.5">{user.name}</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">User ID: #{user.id?.toString().slice(-4)}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 bg-white">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                                <Mail className="h-3 w-3 text-slate-300 dark:text-slate-500" />
                                {user.email}
                              </div>
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                                <Phone className="h-3 w-3 text-slate-300 dark:text-slate-500" />
                                {user.mobile || '-'}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 bg-white">
                            <div className="flex items-center gap-3">
                              <Switch 
                                checked={user.is_active} 
                                onCheckedChange={() => toggleUserStatus(user)}
                                className="data-[state=checked]:bg-emerald-500"
                              />
                              <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest",
                                user.is_active ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                              )}>
                                {user.is_active ? "Enabled" : "Disabled"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-6 px-8 text-right bg-white">
                            <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenModal(user)}
                                className="h-10 w-10 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400"
                              >
                                <Pencil className="h-5 w-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => user.id && handleDelete(user.id, user.name)}
                                className="h-10 w-10 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400"
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-between p-8 border-t border-slate-50 bg-white">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="h-10 rounded-xl border-border font-bold px-4"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="h-10 rounded-xl border-border font-bold px-4"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingUser ? "Edit User Access" : "Grant New Access"}
        description="Configure account details and status for this platform user."
        onSubmit={handleSubmit}
        submitLabel={editingUser ? "Save Changes" : "Create Account"}
        isLoading={isSubmitting}
      >
        <div className="space-y-6 pt-4 bg-white">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
              <Input 
                value={formState.name} 
                onChange={(e) => setFormState({ ...formState, name: e.target.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 20) })}
                maxLength={20}
                className={cn("h-12 rounded-xl bg-white font-bold", formErrors.name ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mobile Number</Label>
              <Input 
                value={formState.mobile} 
                onChange={(e) => setFormState({ ...formState, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                maxLength={10}
                className={cn("h-12 rounded-xl bg-white font-bold", formErrors.mobile ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
            <Input 
              type="email"
              value={formState.email} 
              onChange={(e) => setFormState({ ...formState, email: e.target.value })}
              className={cn("h-12 rounded-xl bg-white font-bold", formErrors.email ? "border-red-500 ring-1 ring-red-500 focus-visible:ring-red-500" : "border-slate-100")}
            />
          </div>

          {!editingUser && (
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
              <Input 
                type="password"
                onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                className="h-12 rounded-xl bg-white border-slate-100 font-bold"
                placeholder="Leave blank for auto-generate"
              />
            </div>
          )}

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100">
            <Switch 
              checked={formState.is_active} 
              onCheckedChange={(checked) => setFormState({ ...formState, is_active: checked })}
            />
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-foreground">Account Status</p>
              <p className="text-xs text-slate-400 font-medium">Allow this user to sign in to the platform.</p>
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
