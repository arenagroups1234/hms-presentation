import { useMemo, useState } from 'react';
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
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PermissionCategory, RoleDefinition, RolePermissionMap } from '@/types/role';

const initialPermissionCategories: PermissionCategory[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: Pencil,
    permissions: [
      { id: 'dashboard:view_dashboard', label: 'View Dashboard' },
      { id: 'dashboard:manage_dashboard', label: 'Manage Dashboard' },
    ],
  },
  {
    id: 'users',
    name: 'Users',
    icon: Pencil,
    permissions: [
      { id: 'users:create_users', label: 'Create Users' },
      { id: 'users:edit_users', label: 'Edit Users' },
      { id: 'users:delete_users', label: 'Delete Users' },
      { id: 'users:view_users', label: 'View Users' },
      { id: 'users:reset_password', label: 'Reset Password Users' },
    ],
  },
  {
    id: 'roles',
    name: 'Roles',
    icon: Pencil,
    permissions: [
      { id: 'roles:create_roles', label: 'Create Roles' },
      { id: 'roles:edit_roles', label: 'Edit Roles' },
      { id: 'roles:delete_roles', label: 'Delete Roles' },
      { id: 'roles:view_roles', label: 'View Roles' },
      { id: 'roles:manage_all_roles', label: 'Manage All Roles' },
    ],
  },
  {
    id: 'media',
    name: 'Media',
    icon: Pencil,
    permissions: [
      { id: 'media:manage_media', label: 'Manage Media' },
      { id: 'media:manage_all_media', label: 'Manage All Media' },
      { id: 'media:create_media', label: 'Create Media' },
      { id: 'media:edit_media', label: 'Edit Media' },
      { id: 'media:view_media', label: 'View Media' },
      { id: 'media:download_media', label: 'Download Media' },
    ],
  },
];

const initialRoles: RoleDefinition[] = [
  {
    id: 'employee',
    name: 'Employee',
    description: 'Employee Role',
    createdAt: '2026-03-20',
    active: true,
    system: false,
  },
  {
    id: 'manager',
    name: 'Manager',
    description: 'Manager Role',
    createdAt: '2026-02-15',
    active: true,
    system: false,
  },
  {
    id: 'hr',
    name: 'HR',
    description: 'HR Role',
    createdAt: '2026-01-30',
    active: true,
    system: false,
  },
];

const initialRolePermissions: RolePermissionMap = {
  employee: ['dashboard:view_dashboard', 'users:view_users', 'media:view_media'],
  manager: ['dashboard:view_dashboard', 'dashboard:manage_dashboard', 'users:create_users', 'roles:view_roles', 'media:manage_media'],
  hr: ['dashboard:view_dashboard', 'users:reset_password', 'roles:manage_all_roles', 'media:manage_all_media'],
};

export default function Roles() {
  const [roles, setRoles] = useState<RoleDefinition[]>(initialRoles);
  const [permissionGroups, setPermissionGroups] = useState<PermissionCategory[]>(initialPermissionCategories);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionMap>(initialRolePermissions);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);
  const [roleForm, setRoleForm] = useState({ name: '', description: '', active: true });
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [deleteRoleId, setDeleteRoleId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const permissionLabelMap = useMemo(
    () =>
      permissionGroups.flatMap((group) => group.permissions).reduce<Record<string, string>>((map, permission) => {
        map[permission.id] = permission.label;
        return map;
      }, {}),
    [permissionGroups],
  );

  const allPermissionIds = useMemo(
    () => permissionGroups.flatMap((group) => group.permissions.map((permission) => permission.id)),
    [permissionGroups],
  );

  const filteredRoles = useMemo(
    () =>
      roles.filter((role) =>
        [role.name, role.description, role.id]
          .join(' ')
          .toLowerCase()
          .includes(searchQuery.toLowerCase()),
      ),
    [roles, searchQuery],
  );

  const openAddRole = () => {
    setEditingRole(null);
    setRoleForm({ name: '', description: '', active: true });
    setSelectedPermissions([]);
    setIsModalOpen(true);
  };

  const openEditRole = (role: RoleDefinition) => {
    setEditingRole(role);
    setRoleForm({ name: role.name, description: role.description, active: role.active });
    setSelectedPermissions(rolePermissions[role.id] ?? []);
    setIsModalOpen(true);
  };

  const saveRole = () => {
    if (!roleForm.name.trim() || !roleForm.description.trim()) {
      return;
    }

    if (editingRole) {
      setRoles((prev) =>
        prev.map((role) =>
          role.id === editingRole.id
            ? { ...role, name: roleForm.name.trim(), description: roleForm.description.trim(), active: roleForm.active }
            : role,
        ),
      );
      setRolePermissions((prev) => ({ ...prev, [editingRole.id]: selectedPermissions }));
    } else {
      const newRole: RoleDefinition = {
        id: roleForm.name.trim().toLowerCase().replace(/\s+/g, '_'),
        name: roleForm.name.trim(),
        description: roleForm.description.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        active: roleForm.active,
        system: false,
      };
      setRoles((prev) => [newRole, ...prev]);
      setRolePermissions((prev) => ({ ...prev, [newRole.id]: selectedPermissions }));
    }
    setIsModalOpen(false);
  };

  const removeRole = () => {
    if (!deleteRoleId) return;
    setRoles((prev) => prev.filter((role) => role.id !== deleteRoleId));
    setRolePermissions((prev) => {
      const next = { ...prev };
      delete next[deleteRoleId];
      return next;
    });
    setShowDeleteDialog(false);
    setDeleteRoleId(null);
  };

  const permissionLabelsForRole = (roleId: string) => {
    const ids = rolePermissions[roleId] ?? [];
    return ids.map((id) => permissionLabelMap[id]).filter(Boolean);
  };

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId) ? prev.filter((id) => id !== permissionId) : [...prev, permissionId],
    );
  };

  const selectAllPermissions = () => setSelectedPermissions(allPermissionIds);
  const clearAllPermissions = () => setSelectedPermissions([]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-screen-xl">
        <div className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Roles</h1>
            <p className="mt-1 text-sm text-gray-500">Manage user roles, slugs, descriptions, permissions and actions.</p>
          </div>
          <Button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAddRole}>
            <Plus className="h-4 w-4" />
            Add Role
          </Button>
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <Input
            placeholder="Search roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
          <Button variant="outline">Search</Button>
        </CardContent>
      </Card>

      <Card className="mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRoles.map((role, index) => {
              const permissions = permissionLabelsForRole(role.id);
              const visiblePermissions = permissions.slice(0, 3);
              const hiddenCount = Math.max(0, permissions.length - visiblePermissions.length);
              return (
                <TableRow key={role.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{role.name}</TableCell>
                  <TableCell>{role.id}</TableCell>
                  <TableCell>{role.description}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {visiblePermissions.map((label) => (
                        <Badge key={label} variant="outline">{label}</Badge>
                      ))}
                      {hiddenCount > 0 && <Badge variant="secondary">+{hiddenCount} more</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="flex justify-end gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openEditRole(role)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setDeleteRoleId(role.id);
                        setShowDeleteDialog(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 text-sm text-gray-500">
          <p>Showing 1 to {filteredRoles.length} of {filteredRoles.length} roles</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">Previous</Button>
            <Button size="sm">1</Button>
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </div>
      </Card>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingRole ? 'Edit Role' : 'Add New Role'}
        description="Manage user roles and their permissions"
        onSubmit={saveRole}
        submitLabel="Save"
        size="sm"
      >
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Role Name</Label>
              <Input
                placeholder="Enter role name"
                value={roleForm.name}
                onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Enter role description"
                value={roleForm.description}
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-gray-900">Select All Permissions</p>
                <p className="text-sm text-gray-500">Select or clear permission groups quickly for this role.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={selectAllPermissions}>Select All</Button>
                <Button variant="outline" size="sm" onClick={clearAllPermissions}>Clear All</Button>
              </div>
            </div>
          </div>

          <div className="space-y-4 max-h-[460px] overflow-y-auto pr-2">
            {permissionGroups.map((group) => {
              const selectedCount = group.permissions.filter((permission) => selectedPermissions.includes(permission.id)).length;
              return (
                <div key={group.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{group.name}</h3>
                      <p className="text-sm text-slate-500">{selectedCount} of {group.permissions.length} selected</p>
                    </div>
                    <div className="text-sm text-slate-400 uppercase tracking-[0.12em]">{group.id}</div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.permissions.map((permission) => (
                      <label key={permission.id} className="group flex cursor-pointer items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-500 transition group-hover:border-emerald-400">
                          <Checkbox
                            checked={selectedPermissions.includes(permission.id)}
                            onCheckedChange={() => togglePermission(permission.id)}
                          />
                        </span>
                        <span>{permission.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ModalForm>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>Are you sure you want to delete this role? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={removeRole}>Delete Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
