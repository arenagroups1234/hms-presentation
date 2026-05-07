import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ModalForm } from '@/components/common/ModalForm';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Pencil, 
  Plus, 
  Trash2, 
  Shield, 
  Search,
  CheckCircle2,
  LayoutGrid,
  Globe,
  Key,
  Building2,
  ArrowRightLeft,
  Loader2,
  Save,
  Info
} from 'lucide-react';
import { RoleDefinition, AppModel, PermissionType } from '@/types/role';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import { 
  getAppModels, 
  getPermissionTypes, 
  getRoles, 
  bulkAssignPermissions, 
  bulkDelegateModules,
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions
} from '@/services/roleService';

export default function Roles() {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'matrix' | 'roles' | 'delegation'>('matrix');
  
  // Data State
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [appModels, setAppModels] = useState<AppModel[]>([]);
  const [permissionTypes, setPermissionTypes] = useState<PermissionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Selection for Matrix
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [matrixState, setMatrixState] = useState<Record<string, string[]>>({}); // modelId -> list of permissionTypeIds

  // Modal State for Roles
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);
  const [roleForm, setRoleForm] = useState({ 
    name: '', 
    code: '', 
    description: '', 
    active: true, 
    organization: user?.organizationId || user?.organization_id || null as string | null 
  });

  // Organization ID for delegation
  const [targetOrgId, setTargetOrgId] = useState('');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const orgId = user?.organizationId || user?.organization_id;
      const [models, types, allRoles] = await Promise.all([
        getAppModels(),
        getPermissionTypes(),
        getRoles(orgId || undefined)
      ]);
      setAppModels(models || []);
      setPermissionTypes(types || []);
      setRoles(allRoles || []);
      
      if (allRoles && allRoles.length > 0 && !selectedRoleId) {
        setSelectedRoleId(allRoles[0].id);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      toast({ title: 'Error', description: 'Failed to sync with permission server.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Fetch permissions when selected role changes
  useEffect(() => {
    if (selectedRoleId && activeTab === 'matrix') {
      fetchCurrentPermissions(selectedRoleId);
    }
  }, [selectedRoleId, activeTab]);

  const fetchCurrentPermissions = async (roleId: string) => {
    try {
      setIsLoading(true);
      const data = await getRolePermissions(roleId);
      // Data is usually an array of {app_model: id, permissions: [id, id]}
      const newState: Record<string, string[]> = {};
      if (Array.isArray(data)) {
        data.forEach((item: any) => {
          newState[item.app_model] = item.permissions;
        });
      }
      setMatrixState(newState);
    } catch (error) {
      console.error('Failed to fetch role permissions');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePermission = (modelId: string, typeId: string) => {
    setMatrixState(prev => {
      const current = prev[modelId] || [];
      const updated = current.includes(typeId) 
        ? current.filter(id => id !== typeId) 
        : [...current, typeId];
      return { ...prev, [modelId]: updated };
    });
  };

  const toggleRowAll = (modelId: string) => {
    setMatrixState(prev => {
      const current = prev[modelId] || [];
      const allTypeIds = permissionTypes.map(t => t.id);
      const isAllSelected = allTypeIds.every(id => current.includes(id));
      return { ...prev, [modelId]: isAllSelected ? [] : allTypeIds };
    });
  };

  const toggleGlobalAll = () => {
    const allTypeIds = permissionTypes.map(t => t.id);
    const allModelIds = appModels.map(m => m.id);
    
    let everythingSelected = true;
    for (const mid of allModelIds) {
      const current = matrixState[mid] || [];
      if (!allTypeIds.every(id => current.includes(id))) {
        everythingSelected = false;
        break;
      }
    }

    const newState: Record<string, string[]> = {};
    allModelIds.forEach(mid => {
      newState[mid] = everythingSelected ? [] : [...allTypeIds];
    });
    setMatrixState(newState);
  };

  const handleBulkSave = async () => {
    if (!selectedRoleId) return;
    try {
      setIsSaving(true);
      const model_permissions = Object.entries(matrixState)
        .filter(([_, pids]) => pids.length > 0)
        .map(([mid, pids]) => ({
          app_model: mid,
          permissions: pids
        }));

      await bulkAssignPermissions({
        role: selectedRoleId,
        model_permissions
      });

      toast({ title: 'Matrix Saved', description: 'Permissions applied to all modules for this role.' });
    } catch (error) {
      toast({ title: 'Save Failed', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRoleSubmit = async () => {
    try {
      setIsSaving(true);
      const orgId = user?.organizationId || user?.organization_id;
      const currentUserId = user?.id;

      const payload = {
        ...roleForm,
        code: roleForm.code || roleForm.name.toLowerCase().replace(/\s+/g, '_'),
        organization: orgId,
        created_by: currentUserId,
        updated_by: currentUserId,
        is_deleted: false
      };

      if (editingRole) {
        await updateRole(editingRole.id, payload);
        toast({ title: 'Role Updated' });
      } else {
        await createRole(payload);
        toast({ title: 'Role Created' });
      }
      setIsRoleModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Role submit error:', error);
      toast({ title: 'Error', description: error.message || 'Failed to save role', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const selectedRole = roles.find(r => r.id === selectedRoleId);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Management"
        description="SuperAdmin control over global templates and cross-module permissions."
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto grid grid-cols-3">
          <TabsTrigger value="matrix" className="rounded-xl h-12 gap-2 ">
            <Shield className="h-4 w-4" /> Permissions Matrix
          </TabsTrigger>
          <TabsTrigger value="roles" className="rounded-xl h-12 gap-2 ">
            <LayoutGrid className="h-4 w-4" /> Role Templates
          </TabsTrigger>
          <TabsTrigger value="delegation" className="rounded-xl h-12 gap-2 ">
            <ArrowRightLeft className="h-4 w-4" /> Delegation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matrix" className="mt-6 space-y-6">
          <Card className="rounded-[2.5rem] border-0 shadow-xl overflow-hidden bg-white">
            <CardHeader className="bg-slate-900 text-white p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                  <CardTitle className="text-2xl font-black tracking-tight">System-wide Matrix</CardTitle>
                  <CardDescription className="text-slate-400 font-medium">Bulk assign permissions for selected role template</CardDescription>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="flex-1 md:w-64">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block">Select Role Template</Label>
                    <select 
                      value={selectedRoleId} 
                      onChange={(e) => setSelectedRoleId(e.target.value)}
                      className="w-full bg-slate-800 border-slate-700 text-white rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary outline-none transition-all"
                    >
                      {roles.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                  <Button 
                    onClick={handleBulkSave} 
                    disabled={isSaving || isLoading}
                    className="h-11 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-black mt-5 shadow-lg shadow-primary/20"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Matrix
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 border-0 dark:bg-slate-700 dark:hover:bg-slate-900/70">
                      <TableHead className="w-[300px] px-8 py-6 font-black text-slate-400 dark:text-slate-100 text-[10px] uppercase tracking-[0.2em]">App Modules</TableHead>
                      <TableHead className="text-center font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={toggleGlobalAll}
                          className="hover:bg-primary/10 hover:text-primary font-black text-[9px] dark:text-slate-100"
                        >
                          SELECT ALL
                        </Button>
                      </TableHead>
                      {permissionTypes.map(t => (
                        <TableHead key={t.id} className="text-center font-black text-slate-400 text-[10px] uppercase tracking-[0.2em] dark:text-slate-100">{t.label || t.code}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                          <TableCell className="px-8"><div className="h-5 bg-slate-100 rounded-md animate-pulse w-48" /></TableCell>
                          <TableCell><div className="h-8 w-8 bg-slate-50 rounded-lg animate-pulse mx-auto" /></TableCell>
                          {permissionTypes.map(t => (
                            <TableCell key={t.id}><div className="h-8 w-8 bg-slate-50 rounded-lg animate-pulse mx-auto" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      appModels.map(m => (
                        <TableRow key={m.id} className="hover:bg-slate-50/50 dark:bg-slate-800 dark:hover:bg-slate-900 transition-colors group">
                          <TableCell className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                <LayoutGrid className="h-4 w-4" />
                              </div>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900 dark:text-slate-100">{m.model_name}</span>
                                <span className="text-[10px] text-slate-400 font-mono uppercase">{m.id.substring(0, 8)}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => toggleRowAll(m.id)}
                              className={cn(
                                "h-8 px-2 rounded-lg text-[9px] font-black transition-all",
                                permissionTypes.every(t => (matrixState[m.id] || []).includes(t.id))
                                  ? "bg-primary text-white border-primary shadow-sm"
                                  : "text-slate-400 hover:text-primary hover:border-primary/40"
                              )}
                            >
                              ALL
                            </Button>
                          </TableCell>
                          {permissionTypes.map(t => (
                            <TableCell key={t.id} className="text-center">
                              <label className={cn(
                                "w-10 h-10 rounded-2xl border-2 flex items-center justify-center mx-auto cursor-pointer transition-all",
                                (matrixState[m.id] || []).includes(t.id) 
                                  ? "bg-primary border-primary scale-110 shadow-lg shadow-primary/20" 
                                  : "bg-white border-slate-100 hover:border-primary/40"
                              )}>
                                <Checkbox 
                                  className="sr-only" 
                                  checked={(matrixState[m.id] || []).includes(t.id)} 
                                  onCheckedChange={() => togglePermission(m.id, t.id)} 
                                />
                                {(matrixState[m.id] || []).includes(t.id) && <CheckCircle2 className="h-4 w-4 text-white" />}
                              </label>
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] border-0 bg-blue-50/50 p-6 flex gap-4 items-start">
            <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold text-blue-900">How this matrix works</h4>
              <p className="text-sm text-blue-700/70 leading-relaxed">
                Changes made here are <span className="font-bold">Global Templates</span>. When you click Save Matrix, 
                all users across the entire ecosystem belonging to the <span className="font-bold">"{selectedRole?.name}"</span> template 
                will have their access levels updated instantly.
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-6">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
             {roles.map(role => (
               <motion.div variants={itemVariants} key={role.id}>
                 <Card className="rounded-3xl border-slate-200 overflow-hidden hover:shadow-lg transition-all group h-full">
                   <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-2xl bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        <Shield className="h-6 w-6" />
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400" onClick={() => { 
                          setEditingRole(role); 
                          setRoleForm({
                            name: role.name,
                            code: role.code,
                            description: role.description,
                            active: role.active,
                            organization: role.organization || null
                          }); 
                          setIsRoleModalOpen(true); 
                        }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 tracking-tight dark:text-slate-100">{role.name}</h4>
                      <p className="text-sm text-slate-500 font-medium dark:text-slate-300">{role.description}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                       <Badge variant="outline" className="rounded-lg bg-slate-50 font-mono text-[10px] uppercase">{role.scope}</Badge>
                       {role.system && <Badge className="rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-100 border-0 text-[10px] uppercase">System Template</Badge>}
                    </div>
                 </div>
                 </Card>
               </motion.div>
             ))}
             <motion.button 
               variants={itemVariants}
               onClick={() => { setEditingRole(null); setRoleForm({ name: '', code: '', description: '', active: true, organization: null }); setIsRoleModalOpen(true); }}
               className="rounded-3xl border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-primary/40 hover:text-primary transition-all group"
             >
               <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                 <Plus className="h-6 w-6" />
               </div>
               <span className="font-bold uppercase tracking-widest text-[10px]">Create New Template</span>
             </motion.button>
          </motion.div>
        </TabsContent>

        <TabsContent value="delegation" className="mt-6">
           <Card className="rounded-[2.5rem] border-primary/20 bg-primary/5 p-8 flex flex-col md:flex-row items-center gap-8 mb-8">
            <div className="w-20 h-20 rounded-[2rem] bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20">
              <Key className="h-10 w-10" />
            </div>
            <div className="flex-1 space-y-2 text-center md:text-left">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Management Delegation</h3>
              <p className="text-slate-500 font-medium">Grant Organization Owners rights to manage specific modules for their staff.</p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                 <div className="space-y-1 flex-1 max-w-sm">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Target Organization UID</Label>
                    <Input value={targetOrgId} onChange={e => setTargetOrgId(e.target.value)} className="rounded-xl h-12 bg-white border-primary/20" />
                 </div>
                 <Button className="h-12 px-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold mt-auto">
                    Load Existing Rights
                 </Button>
              </div>
            </div>
          </Card>

          <motion.div variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
             {appModels.map(m => (
              <motion.div variants={itemVariants} key={m.id} className="h-full">
                <Card key={m.id} className="rounded-3xl border-slate-100 hover:shadow-md transition-all group p-6 space-y-6 h-full">
                   <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        <LayoutGrid className="h-6 w-6" />
                      </div>
                      <Checkbox className="rounded-lg h-6 w-6 border-slate-200 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-900 dark:text-slate-100">{m.model_name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-300 font-medium leading-relaxed">Allow owner to assign/revoke roles for this module.</p>
                   </div>
                </Card>
              </motion.div>
             ))}
          </motion.div>

          <div className="mt-8 flex justify-end">
             <Button size="lg" className="rounded-2xl px-12 h-14 font-black text-base shadow-lg bg-primary hover:bg-primary/90 text-white">
                Save Delegation Rights
             </Button>
          </div>
        </TabsContent>
      </Tabs>

      <ModalForm
        open={isRoleModalOpen}
        onOpenChange={setIsRoleModalOpen}
        title={editingRole ? "Edit Role Template" : "New Role Template"}
        description="Global templates are available to all organizations."
        onSubmit={handleRoleSubmit}
        isLoading={isSaving}
      >
        <div className="space-y-4">
           <div className="space-y-2">
              <Label>Template Name *</Label>
              <Input value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} placeholder="e.g. Front Desk Agent" />
           </div>
           <div className="space-y-2">
              <Label>Template Code (Slug)</Label>
              <Input value={roleForm.code} onChange={e => setRoleForm({...roleForm, code: e.target.value})} placeholder="e.g. front_desk" disabled={!!editingRole} />
           </div>
           <div className="space-y-2">
              <Label>Description</Label>
              <Input value={roleForm.description} onChange={e => setRoleForm({...roleForm, description: e.target.value})} placeholder="What can this role do?" />
           </div>
        </div>
      </ModalForm>
    </div>
  );
}
