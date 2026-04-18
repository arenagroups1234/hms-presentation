import { useMemo, useState, useEffect } from 'react';
import apiClient from '@/api/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ModalForm } from '@/components/common/ModalForm';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Pencil, 
  Plus, 
  Trash2, 
  Shield, 
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  Lock,
  Globe,
  Settings2,
  Key,
  Building2,
  ArrowRightLeft
} from 'lucide-react';
import { RoleDefinition, AppModel, PermissionType, ModelPermission } from '@/types/role';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';
import { useToast } from '@/hooks/use-toast';

export default function Roles() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'templates' | 'delegation'>('templates');
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [appModels, setAppModels] = useState<AppModel[]>([]);
  const [permissionTypes, setPermissionTypes] = useState<PermissionType[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDelegationModalOpen, setIsDelegationModalOpen] = useState(false);
  
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);
  const [roleForm, setRoleForm] = useState({ name: '', code: '', description: '', active: true, organization: null as string | null });
  
  // Matrix States
  const [matrixState, setMatrixState] = useState<Record<string, string[]>>({});
  const [delegationState, setDelegationState] = useState<Record<string, boolean>>({}); // modelId -> can_manage_roles
  
  const [targetOrgId] = useState('37857a1f-9924-4ecf-9f96-996490c648dd');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const fetchDiscoveryData = async () => {
    try {
      const [modelsRes, typesRes, rolesRes] = await Promise.all([
        apiClient.get('permissions/app-models/'),
        apiClient.get('permissions/permission-types/'),
        apiClient.get('superadmin/roles/')
      ]);
      setAppModels(modelsRes.data);
      setPermissionTypes(typesRes.data);
      setRoles(rolesRes.data);
    } catch (error) {
      // Mock data for development
      setAppModels([
        { id: 'mod-hotel', model_name: 'Hotel Management' },
        { id: 'mod-booking', model_name: 'Booking System' },
        { id: 'mod-inventory', model_name: 'Inventory/Stock' },
        { id: 'mod-payroll', model_name: 'Payroll & Salary' }
      ]);
      setPermissionTypes([
        { id: 't1', code: 'view', label: 'View' },
        { id: 't2', code: 'add', label: 'Add' },
        { id: 't3', code: 'change', label: 'Edit' },
        { id: 't4', code: 'delete', label: 'Delete' }
      ]);
      setRoles([
        { id: 'super_admin', name: 'Super Admin', description: 'Total system control', active: true, system: true, scope: 'global', createdAt: '2024-01-01' },
        { id: 'org_owner', name: 'Org Owner Template', description: 'Default for new owners', active: true, system: true, scope: 'organization', createdAt: '2024-01-02' }
      ]);
    }
  };

  useEffect(() => { fetchDiscoveryData(); }, []);

  const filteredRoles = useMemo(() =>
    roles.filter((r) => [r.name, r.id].join(' ').toLowerCase().includes(searchQuery.toLowerCase())),
    [roles, searchQuery]
  );

  // --- TEMPLATE LOGIC ---
  const toggleMatrixPermission = (modelId: string, typeId: string) => {
    setMatrixState(prev => {
      const current = prev[modelId] || [];
      return { ...prev, [modelId]: current.includes(typeId) ? current.filter(id => id !== typeId) : [...current, typeId] };
    });
  };

  const handleSaveTemplate = async () => {
    setIsLoading(true);
    try {
      let roleId = editingRole?.id;
      
      // Step 2: Create/Update Role
      if (!editingRole) {
        // Clean payload: API expects name, code, description, organization
        const payload = {
          name: roleForm.name.trim(),
          code: roleForm.code.trim() || roleForm.name.trim().toLowerCase().replace(/\s+/g, '_'),
          description: roleForm.description.trim(),
          organization: roleForm.organization || null // explicitly null for global
        };

        const res = await apiClient.post('superadmin/roles/', payload);
        roleId = res.data.id;
      }

      // Step 3: Bulk Assign Permissions
      const modelPermissions = Object.entries(matrixState)
        .filter(([_, pids]) => pids.length > 0)
        .map(([mid, pids]) => ({ 
          app_model: mid, 
          permissions: pids 
        }));

      // NOTE: Using bulk_assign without trailing slash to see if it fixes 405
      await apiClient.post('permissions/role-permissions/bulk_assign/', { 
        role: roleId, 
        model_permissions: modelPermissions 
      });

      toast({ title: 'Template Saved', description: 'Role and global matrix updated.' });
      setIsModalOpen(false);
      fetchDiscoveryData();
    } catch (e: any) { 
      console.error('Save failed:', e.response?.data || e.message);
      toast({ 
        title: 'Error saving', 
        description: e.response?.data?.message || 'Check if the role code is unique.',
        variant: 'destructive' 
      }); 
    }
    finally { setIsLoading(false); }
  };

  // --- DELEGATION LOGIC ---
  const toggleDelegation = (modelId: string) => {
    setDelegationState(prev => ({ ...prev, [modelId]: !prev[modelId] }));
  };

  const handleSaveDelegation = async () => {
    setIsLoading(true);
    try {
      const delegated_modules = Object.entries(delegationState).map(([mid, can]) => ({
        app_model: mid,
        can_manage_roles: can
      }));
      await apiClient.post('permissions/delegated-modules/bulk_delegate/', {
        organization: targetOrgId,
        delegated_modules
      });
      toast({ title: 'Delegation Successful', description: `Rights granted to Organization: ${targetOrgId.substring(0, 8)}` });
      setIsDelegationModalOpen(false);
    } catch (e) { toast({ title: 'Delegation Failed', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role & Rights Management"
        description="Switch between Global Templates and Organization-specific Delegation."
        action={activeTab === 'templates' ? { label: 'New Template', onClick: () => { setEditingRole(null); setIsModalOpen(true); }, icon: <Plus className="h-4 w-4" /> } : undefined}
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto grid grid-cols-2">
          <TabsTrigger value="templates" className="rounded-xl h-12 gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Globe className="h-4 w-4" /> Global Templates
          </TabsTrigger>
          <TabsTrigger value="delegation" className="rounded-xl h-12 gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <ArrowRightLeft className="h-4 w-4" /> Module Delegation
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === 'templates' ? (
        <Card className="rounded-3xl border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search templates..." className="pl-10 h-10 rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-100">SuperAdmin Mode</Badge>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold px-6">Template Name</TableHead>
                <TableHead className="font-bold">Slug/Code</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="text-right px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRoles.map((role) => (
                <TableRow key={role.id} className="group hover:bg-slate-50/50">
                  <TableCell className="px-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{role.name}</span>
                      <span className="text-xs text-slate-500">{role.description}</span>
                    </div>
                  </TableCell>
                  <TableCell><code className="text-[10px] bg-slate-100 px-2 py-1 rounded font-mono uppercase">{role.id.substring(0, 12)}</code></TableCell>
                  <TableCell>{role.system ? <Badge className="bg-primary/10 text-primary border-0">Locked System</Badge> : <Badge variant="outline">Custom</Badge>}</TableCell>
                  <TableCell className="text-right px-6">
                    <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => { setEditingRole(role); setIsModalOpen(true); }}>
                      <Pencil className="h-4 w-4 text-slate-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="rounded-[2.5rem] border-primary/20 bg-primary/5 p-8 flex flex-col md:flex-row items-center gap-8">
            <div className="w-20 h-20 rounded-[2rem] bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20">
              <Building2 className="h-10 w-10" />
            </div>
            <div className="flex-1 space-y-2 text-center md:text-left">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Organization Delegation (Step 4)</h3>
              <p className="text-slate-500 font-medium">Select an organization to grant them management rights over specific modules.</p>
              <div className="flex items-center gap-2 pt-2 justify-center md:justify-start">
                <span className="text-xs font-black uppercase text-slate-400 tracking-widest">Active Org UID:</span>
                <code className="text-xs font-bold text-primary bg-white px-3 py-1 rounded-full border border-primary/20">{targetOrgId}</code>
              </div>
            </div>
            <Button size="lg" className="rounded-2xl px-10 h-14 font-black text-base shadow-lg" onClick={() => setIsDelegationModalOpen(true)}>
              Start Delegation
            </Button>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {appModels.map(m => (
              <Card key={m.id} className="rounded-3xl border-slate-100 hover:border-primary/40 transition-all group overflow-hidden">
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <LayoutGrid className="h-5 w-5" />
                    </div>
                    {delegationState[m.id] ? <Badge className="bg-emerald-500">MANAGABLE</Badge> : <Badge variant="outline" className="text-slate-400">READ ONLY</Badge>}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{m.model_name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{m.id}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* MATRIX MODAL (TEMPLATES) */}
      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Global Template Editor"
        description="Mass assign permissions to modules for a system-wide role template."
        onSubmit={handleSaveTemplate}
        isLoading={isLoading}
        size="xl"
      >
         <div className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-6 rounded-[2rem] border">
              <div className="space-y-2">
                <Label className="font-bold">Template Name</Label>
                <Input value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} className="rounded-xl bg-white" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Description</Label>
                <Input value={roleForm.description} onChange={e => setRoleForm({...roleForm, description: e.target.value})} className="rounded-xl bg-white" />
              </div>
           </div>

           <div className="border rounded-[2rem] overflow-hidden bg-white shadow-xl shadow-slate-200/50">
              <Table>
                <TableHeader className="bg-slate-900">
                  <TableRow className="border-0">
                    <TableHead className="text-white font-black px-8 py-6">MODULES</TableHead>
                    {permissionTypes.map(t => (
                      <TableHead key={t.id} className="text-center text-white font-black text-[10px] uppercase tracking-widest">{t.label || t.code}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appModels.map(m => (
                    <TableRow key={m.id} className="hover:bg-primary/5">
                      <TableCell className="px-8 font-bold text-slate-900">{m.model_name}</TableCell>
                      {permissionTypes.map(t => (
                        <TableCell key={t.id} className="text-center">
                          <label className={cn(
                            "w-10 h-10 rounded-2xl border-2 flex items-center justify-center mx-auto cursor-pointer transition-all",
                            (matrixState[m.id] || []).includes(t.id) ? "bg-primary border-primary scale-110 shadow-lg shadow-primary/20" : "bg-white border-slate-100 hover:border-primary/40"
                          )}>
                            <Checkbox className="sr-only" checked={(matrixState[m.id] || []).includes(t.id)} onCheckedChange={() => toggleMatrixPermission(m.id, t.id)} />
                            {(matrixState[m.id] || []).includes(t.id) && <CheckCircle2 className="h-4 w-4 text-white" />}
                          </label>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
           </div>
         </div>
      </ModalForm>

      {/* DELEGATION MODAL */}
      <ModalForm
        open={isDelegationModalOpen}
        onOpenChange={setIsDelegationModalOpen}
        title="Grant Management Delegation"
        description="Decide which modules the Organization Owner can manage for their own property."
        onSubmit={handleSaveDelegation}
        submitLabel="Confirm Delegation"
        isLoading={isLoading}
        size="lg"
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4 bg-purple-50 p-6 rounded-[2rem] border border-purple-100 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-purple-500 flex items-center justify-center text-white">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-black uppercase text-purple-400 tracking-widest">Target Organization</p>
              <h4 className="text-lg font-black text-purple-900">{targetOrgId}</h4>
            </div>
          </div>

          <div className="grid gap-3">
            {appModels.map(m => (
              <div key={m.id} className={cn(
                "flex items-center justify-between p-5 rounded-3xl border transition-all cursor-pointer",
                delegationState[m.id] ? "bg-white border-primary shadow-lg ring-1 ring-primary/10" : "bg-slate-50 border-transparent hover:bg-slate-100"
              )} onClick={() => toggleDelegation(m.id)}>
                <div className="flex items-center gap-4">
                   <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-colors", delegationState[m.id] ? "bg-primary text-white" : "bg-white text-slate-400")}>
                      <LayoutGrid className="h-6 w-6" />
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-900">{m.model_name}</h4>
                      <p className="text-xs text-slate-500">Allow owner to assign/revoke roles for this module?</p>
                   </div>
                </div>
                <div className={cn("w-14 h-8 rounded-full relative transition-all duration-300", delegationState[m.id] ? "bg-primary" : "bg-slate-300")}>
                   <div className={cn("absolute top-1 w-6 h-6 bg-white rounded-full transition-all duration-300 shadow-sm", delegationState[m.id] ? "left-7" : "left-1")} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </ModalForm>

      {/* Delete Confirmation */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl border-0 shadow-2xl max-w-sm">
          <div className="flex flex-col items-center text-center p-2">
            <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8" />
            </div>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Delete Role Template?</DialogTitle>
              <DialogDescription className="pt-2">
                This will delete the global template and all associated permission bridges in the matrix.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-col gap-2 w-full mt-6">
              <Button variant="destructive" className="w-full h-11 rounded-xl font-bold">
                Delete Permenantally
              </Button>
              <Button variant="ghost" className="w-full h-11 rounded-xl text-slate-500 font-bold" onClick={() => setShowDeleteDialog(false)}>
                Keep Template
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
