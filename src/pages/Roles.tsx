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
  Key,
  Building2,
  ArrowRightLeft,
  Loader2,
  Save,
  Info,
  AlertCircle
} from 'lucide-react';
import { RoleDefinition, AppModel, PermissionType } from '@/types/role';
import { Organization } from '@/types/organization';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/common/PageHeader';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import { 
  getAppModels, 
  getPermissionTypes, 
  getRoles, 
  bulkAssignPermissions, 
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions,
  getSuperAdminAppModels,
  superAdminBulkDelegateModules,
  getSuperAdminRoles,
  getSuperAdminPermissionTypes,
  getSuperAdminRolePermissions,
  superAdminBulkAssignPermissions,
  createSuperAdminRole,
  updateSuperAdminRole,
  deleteSuperAdminRole,
  getSuperAdminDelegatedModules
} from '@/services/roleService';
import { getOrganizations } from '@/services/organizationService';

export default function Roles() {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'super_admin';
  const [activeTab, setActiveTab] = useState<'matrix' | 'roles' | 'delegation'>('matrix');
  
  // Data State
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [appModels, setAppModels] = useState<AppModel[]>([]);
  const [permissionTypes, setPermissionTypes] = useState<PermissionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // SuperAdmin Specific State
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [superAdminModels, setSuperAdminModels] = useState<AppModel[]>([]);
  const [delegationState, setDelegationState] = useState<string[]>([]); // list of model IDs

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

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const orgId = user?.organizationId || user?.organization_id;
      
      const requests: Promise<any>[] = [
        isSuperAdmin ? getSuperAdminAppModels() : getAppModels(),
        isSuperAdmin ? getSuperAdminPermissionTypes() : getPermissionTypes(),
        isSuperAdmin ? getSuperAdminRoles() : getRoles(orgId || undefined)
      ];

      if (isSuperAdmin) {
        requests.push(getOrganizations());
      }

      const results = await Promise.all(requests);
      
      // Aggressive Case-insensitive Deduplicate helper
      const deduplicate = (arr: any[], key: string) => {
        const seen = new Set();
        return (arr || []).filter(item => {
          const val = String(item[key] || '').toLowerCase().trim();
          if (!val || seen.has(val)) return false;
          seen.add(val);
          return true;
        });
      };

      const uniqueModels = deduplicate(results[0], 'model_name');
      const uniquePerms = deduplicate(results[1], 'code');
      const uniqueRoles = deduplicate(results[2], 'name');

      setAppModels(uniqueModels);
      setPermissionTypes(uniquePerms);
      setRoles(uniqueRoles);
      
      if (isSuperAdmin) {
        setOrganizations(deduplicate(results[3], 'id'));
        setSuperAdminModels(uniqueModels);
      }
      
      if (uniqueRoles.length > 0 && !selectedRoleId) {
        setSelectedRoleId(uniqueRoles[0].id);
      }

      // Store references for permission mapping
      (window as any)._allModels = results[0];
      (window as any)._allPerms = results[1];
      (window as any)._uiModels = uniqueModels;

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
      setMatrixState({}); // Clear previous state
      
      const data = isSuperAdmin ? await getSuperAdminRolePermissions(roleId) : await getRolePermissions(roleId);
      const newState: Record<string, string[]> = {};
      
      const allModels = (window as any)._allModels || [];
      const allPermTypes = (window as any)._allPerms || [];
      const uiModels = (window as any)._uiModels || [];

      if (Array.isArray(data)) {
        data.forEach((item: any) => {
          const rawModelId = typeof item.app_model === 'object' ? item.app_model.id : item.app_model;
          if (!rawModelId) return;

          // Find the model object to get its name
          const modelObj = allModels.find((m: any) => m.id === rawModelId);
          if (!modelObj) return;
          
          const normalizedName = modelObj.model_name.toLowerCase().trim();
          
          // Find the corresponding UI model we're actually showing
          const uiModel = uiModels.find((m: any) => m.model_name.toLowerCase().trim() === normalizedName);
          if (!uiModel) return;

          const targetModelId = uiModel.id;

          const perms = Array.isArray(item.permissions) 
            ? item.permissions.map((p: any) => {
                const pVal = typeof p === 'object' ? (p.id || p.code) : p;
                // Match by ID or code to be sure
                const pt = allPermTypes.find((t: any) => t.id === pVal || t.code === pVal);
                return pt ? pt.id : pVal;
              }).filter(Boolean)
            : [];

          if (perms.length > 0) {
            newState[targetModelId] = Array.from(new Set([...(newState[targetModelId] || []), ...perms]));
          }
        });
      }
      setMatrixState(newState);
    } catch (error) {
      console.error('Failed to fetch role permissions:', error);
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

  const ROLE_TEMPLATES = {
    'hotel_admin': {
      label: 'Hotel Admin',
      modules: ['hotel', 'room', 'booking', 'guest', 'housekeeping', 'staff', 'inventory'],
      permissions: ['view', 'add', 'change', 'delete']
    },
    'restaurant_admin': {
      label: 'Restaurant Admin',
      modules: ['restaurant', 'menuitem', 'restaurantorder', 'restauranttable', 'tablereservation', 'inventory'],
      permissions: ['view', 'add', 'change', 'delete']
    }
  };

  const applyTemplate = (type: keyof typeof ROLE_TEMPLATES) => {
    const template = ROLE_TEMPLATES[type];
    const newState: Record<string, string[]> = { ...matrixState };
    
    const allPermTypes = (window as any)._allPerms || [];
    const uiModels = (window as any)._uiModels || [];

    uiModels.forEach((m: any) => {
      const normalizedName = m.model_name.toLowerCase().trim();
      const shouldInclude = template.modules.some(tm => normalizedName.includes(tm));

      if (shouldInclude) {
        // Find IDs for view, add, change, delete
        const targetPermIds = allPermTypes
          .filter((pt: any) => template.permissions.includes(pt.code.toLowerCase()))
          .map((pt: any) => pt.id);
        
        newState[m.id] = targetModelId => Array.from(new Set([...(newState[m.id] || []), ...targetPermIds]));
      }
    });

    setMatrixState(newState);
    toast({ 
      title: `${template.label} Template Applied`, 
      description: 'Permissions selected based on industry standards. Review and save.' 
    });
  };

  const handleBulkSave = async () => {
    if (!selectedRoleId) return;
    try {
      setIsSaving(true);
      const model_permissions = Object.entries(matrixState)
        .filter(([_, pids]) => Array.isArray(pids) && pids.length > 0)
        .map(([mid, pids]) => ({
          app_model: mid,
          permissions: pids
        }));

      if (isSuperAdmin) {
        await superAdminBulkAssignPermissions({
          role: selectedRoleId,
          model_permissions
        });
      } else {
        await bulkAssignPermissions({
          role: selectedRoleId,
          model_permissions
        });
      }

      toast({ title: 'Permissions Updated', description: 'Matrix saved successfully.' });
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
        if (isSuperAdmin) {
          await updateSuperAdminRole(editingRole.id, payload);
        } else {
          await updateRole(editingRole.id, payload);
        }
        toast({ title: 'Role Updated' });
      } else {
        if (isSuperAdmin) {
          await createSuperAdminRole(payload);
        } else {
          await createRole(payload);
        }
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

  const handleDeleteRole = async (id: string) => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    try {
      if (isSuperAdmin) {
        await deleteSuperAdminRole(id);
      } else {
        await deleteRole(id);
      }
      toast({ title: 'Role Deleted' });
      fetchData();
    } catch (error) {
      toast({ title: 'Delete Failed', variant: 'destructive' });
    }
  };

  // Delegation logic
  const toggleDelegation = (modelId: string) => {
    setDelegationState(prev => 
      prev.includes(modelId) 
        ? prev.filter(id => id !== modelId) 
        : [...prev, modelId]
    );
  };

  const handleDelegationSave = async () => {
    if (!selectedOrgId) {
      toast({ title: 'Error', description: 'Please select an organization first.', variant: 'destructive' });
      return;
    }
    try {
      setIsSaving(true);
      const payload = {
        organization: selectedOrgId,
        delegated_modules: delegationState.map(mid => ({
          app_model: mid,
          can_manage_roles: true
        }))
      };
      await superAdminBulkDelegateModules(payload);
      toast({ title: 'Success', description: 'Modules delegated successfully.' });
    } catch (error) {
      toast({ title: 'Delegation Failed', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const selectedRole = roles.find(r => r.id === selectedRoleId);
  const selectedOrg = organizations.find(o => o.id === selectedOrgId);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Permissions & Roles"
        description="Configure access levels for your organization staff and management teams."
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className={cn(
          "bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto grid",
          isSuperAdmin ? "grid-cols-3" : "grid-cols-2"
        )}>
          <TabsTrigger value="matrix" className="rounded-xl h-12 gap-2 ">
            <Shield className="h-4 w-4" /> Permissions Matrix
          </TabsTrigger>
          <TabsTrigger value="roles" className="rounded-xl h-12 gap-2 ">
            <LayoutGrid className="h-4 w-4" /> Staff Roles
          </TabsTrigger>
          {isSuperAdmin && (
            <TabsTrigger value="delegation" className="rounded-xl h-12 gap-2 ">
              <ArrowRightLeft className="h-4 w-4" /> Delegation
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="matrix" className="mt-6 space-y-6">
          {appModels.length === 0 && !isLoading ? (
            <Card className="rounded-[2.5rem] border-0 shadow-xl overflow-hidden bg-amber-50 p-12 text-center flex flex-col items-center gap-4">
              <div className="p-4 bg-amber-100 rounded-full text-amber-600">
                <AlertCircle className="h-12 w-12" />
              </div>
              <div>
                <h3 className="text-xl font-black text-amber-900">No Modules Available</h3>
                <p className="text-amber-700 max-w-md mx-auto mt-2">
                  SuperAdmin has not delegated any modules to your organization yet. 
                  Please contact system administration to enable features for your account.
                </p>
              </div>
            </Card>
          ) : (
            <>
              <Card className="rounded-[2.5rem] border-0 shadow-xl overflow-hidden bg-white">
                <CardHeader className="bg-slate-900 text-white p-8">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-1">
                      <CardTitle className="text-2xl font-black tracking-tight">Access Control Matrix</CardTitle>
                      <CardDescription className="text-slate-400 font-medium">Define actions for "{selectedRole?.name || 'Selected Role'}"</CardDescription>
                    </div>
                    <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => applyTemplate('hotel_admin')}
                          className="h-11 px-4 rounded-xl border-slate-700 bg-slate-800 text-blue-400 hover:bg-slate-700 font-bold text-xs"
                        >
                          <Building2 className="h-4 w-4 mr-2" />
                          Apply Hotel Admin
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => applyTemplate('restaurant_admin')}
                          className="h-11 px-4 rounded-xl border-slate-700 bg-slate-800 text-amber-400 hover:bg-slate-700 font-bold text-xs"
                        >
                          <LayoutGrid className="h-4 w-4 mr-2" />
                          Apply Restaurant Admin
                        </Button>
                      </div>
                      <div className="flex-1 md:w-64">
                        <Label className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block">Target Staff Role</Label>
                        <select 
                          value={selectedRoleId} 
                          onChange={(e) => setSelectedRoleId(e.target.value)}
                          className="w-full bg-slate-800 border-slate-700 text-white rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary outline-none transition-all"
                        >
                          <option value="" disabled>Select a role</option>
                          {roles.map(r => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                          ))}
                        </select>
                      </div>
                      <Button 
                        onClick={handleBulkSave} 
                        disabled={isSaving || isLoading || !selectedRoleId}
                        className="h-11 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-black mt-5 shadow-lg shadow-primary/20"
                      >
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        Save Permissions
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50 border-0">
                          <TableHead className="w-[300px] px-8 py-6 font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">Delegated Modules</TableHead>
                          <TableHead className="text-center font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={toggleGlobalAll}
                              className="hover:bg-primary/10 hover:text-primary font-black text-[9px]"
                            >
                              SELECT ALL
                            </Button>
                          </TableHead>
                          {permissionTypes.map(t => (
                            <TableHead key={t.id} className="text-center font-black text-slate-400 text-[10px] uppercase tracking-[0.2em]">{t.label || t.code}</TableHead>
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
                            <TableRow key={m.id} className="hover:bg-slate-50/50 transition-colors group">
                              <TableCell className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-lg bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                    <LayoutGrid className="h-4 w-4" />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-bold text-slate-900">{m.model_name}</span>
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
                                    permissionTypes.length > 0 && permissionTypes.every(t => (matrixState[m.id] || []).includes(t.id))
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
                  <h4 className="font-bold text-blue-900">How permissions work</h4>
                  <p className="text-sm text-blue-700/70 leading-relaxed">
                    Changes applied here will immediately affect all users assigned to the <span className="font-bold">"{selectedRole?.name}"</span> role. 
                    These permissions are scoped to your organization and based on modules delegated by SuperAdmin.
                  </p>
                </div>
              </Card>
            </>
          )}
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
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => handleDeleteRole(role.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 tracking-tight">{role.name}</h4>
                      <p className="text-sm text-slate-500 font-medium">{role.description}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                       <Badge variant="outline" className="rounded-lg bg-slate-50 font-mono text-[10px] uppercase">{role.scope}</Badge>
                       {role.system && <Badge className="rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-100 border-0 text-[10px] uppercase">Default Role</Badge>}
                    </div>
                 </div>
                 </Card>
               </motion.div>
             ))}
             <motion.button 
               variants={itemVariants}
               onClick={() => { setEditingRole(null); setRoleForm({ name: '', code: '', description: '', active: true, organization: user?.organizationId || user?.organization_id || null }); setIsRoleModalOpen(true); }}
               className="rounded-3xl border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-primary/40 hover:text-primary transition-all group"
             >
               <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                 <Plus className="h-6 w-6" />
               </div>
               <span className="font-bold uppercase tracking-widest text-[10px]">Create New Role</span>
             </motion.button>
          </motion.div>
        </TabsContent>

        {isSuperAdmin && (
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
                    <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400">Target Organization</Label>
                    <select 
                      value={selectedOrgId} 
                      onChange={(e) => {
                        setSelectedOrgId(e.target.value);
                        setDelegationState([]);
                      }}
                      className="w-full bg-white border-primary/20 rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary outline-none transition-all"
                    >
                      <option value="" disabled>Select Organization</option>
                      {organizations.map(org => (
                        <option key={org.id} value={org.id}>{org.name} ({org.owner_email})</option>
                      ))}
                    </select>
                  </div>
                  <Button 
                    className="h-12 px-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold mt-auto"
                    onClick={async () => {
                      if (selectedOrg) {
                        try {
                          setIsLoading(true);
                          const data = await getSuperAdminDelegatedModules(selectedOrg.id);
                          setDelegationState(data.map((m: any) => m.app_model));
                          toast({ title: 'Rights Loaded', description: `Existing rights for ${selectedOrg.name} fetched.` });
                        } catch (error) {
                          toast({ title: 'Fetch Failed', description: 'Could not load existing delegation rights.', variant: 'destructive' });
                        } finally {
                          setIsLoading(false);
                        }
                      }
                    }}
                  >
                    Load Existing Rights
                  </Button>
                </div>
              </div>
            </Card>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {superAdminModels.map(m => (
                <motion.div variants={itemVariants} key={m.id} className="h-full">
                  <Card 
                    onClick={() => toggleDelegation(m.id)}
                    className={cn(
                      "rounded-3xl border-2 transition-all group p-6 space-y-6 h-full cursor-pointer",
                      delegationState.includes(m.id)
                        ? "bg-primary/5 border-primary"
                        : "border-slate-100 hover:shadow-md"
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                        delegationState.includes(m.id) ? "bg-primary text-white" : "bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                      )}>
                        <LayoutGrid className="h-6 w-6" />
                      </div>
                      <Checkbox 
                        checked={delegationState.includes(m.id)}
                        onCheckedChange={() => toggleDelegation(m.id)}
                        className="rounded-lg h-6 w-6 border-slate-200 data-[state=checked]:bg-primary data-[state=checked]:border-primary" 
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{m.model_name}</h4>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">Allow owner to assign/revoke roles for this module.</p>
                    </div>
                    {delegationState.includes(m.id) && (
                      <div className="flex items-center gap-1.5 text-primary">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-xs font-black uppercase tracking-wider">Selected</span>
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-8 flex justify-end">
              <Button 
                size="lg" 
                onClick={handleDelegationSave}
                disabled={isSaving || !selectedOrgId}
                className="rounded-2xl px-12 h-14 font-black text-base shadow-lg bg-primary hover:bg-primary/90 text-white"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                Save Delegation Rights
              </Button>
            </div>
          </TabsContent>
        )}
      </Tabs>

      <ModalForm
        open={isRoleModalOpen}
        onOpenChange={setIsRoleModalOpen}
        title={editingRole ? "Edit Staff Role" : "New Staff Role"}
        description="Define a new role for your organization staff."
        onSubmit={handleRoleSubmit}
        isLoading={isSaving}
      >
        <div className="space-y-4">
           <div className="space-y-2">
              <Label>Role Name *</Label>
              <Input value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} placeholder="e.g. Senior Receptionist" />
           </div>
           <div className="space-y-2">
              <Label>Role Code (Slug)</Label>
              <Input value={roleForm.code} onChange={e => setRoleForm({...roleForm, code: e.target.value})} placeholder="e.g. senior_receptionist" disabled={!!editingRole} />
           </div>
           <div className="space-y-2">
              <Label>Description</Label>
              <Input value={roleForm.description} onChange={e => setRoleForm({...roleForm, description: e.target.value})} placeholder="What responsibilities does this role have?" />
           </div>
        </div>
      </ModalForm>
    </div>
  );
}
