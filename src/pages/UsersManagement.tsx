import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ModalForm } from "@/components/common/ModalForm";
import { Plus, Pencil, Trash2, Key, UserCog } from "lucide-react";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  active: boolean;
};

const roles = ["super_admin", "hotel_admin", "manager", "staff"];

export default function UsersManagement() {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formUser, setFormUser] = useState<Partial<User>>({
    name: "",
    email: "",
    phone: "",
    role: "hotel_admin",
    active: true,
  });

  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: "John Admin",
      email: "admin@hotel.com",
      phone: "+91 9876543210",
      role: "hotel_admin",
      active: true,
    },
    {
      id: 2,
      name: "Rahul Manager",
      email: "manager@hotel.com",
      phone: "+91 9123456789",
      role: "manager",
      active: true,
    },
  ]);

  // 🔍 Search Filter
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  // 🔄 Role Update
  const updateRole = (id: number, role: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role } : u))
    );
  };

  // 🔘 Status Toggle
  const toggleStatus = (id: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, active: !u.active } : u
      )
    );
  };

  // ❌ Delete
  const deleteUser = (id: number) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const handleOpenAddUser = () => {
    setFormUser({
      name: "",
      email: "",
      phone: "",
      role: "hotel_admin",
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleSubmitUser = () => {
    if (!formUser.name || !formUser.email || !formUser.phone || !formUser.role) {
      return;
    }

    const nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    setUsers([
      ...users,
      {
        id: nextId,
        name: formUser.name,
        email: formUser.email,
        phone: formUser.phone,
        role: formUser.role,
        active: formUser.active ?? true,
      },
    ]);
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Users</h1>

        <Button className="flex gap-2" onClick={handleOpenAddUser}>
          <Plus size={16} /> Add User
        </Button>
      </div>

      {/* SEARCH */}
      <Card>
        <CardContent className="flex gap-4 p-4">
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button>Search</Button>
        </CardContent>
      </Card>

      {/* USERS LIST */}
      <div className="space-y-3">
        {filteredUsers.map((user) => (
          <Card key={user.id}>
            <CardContent className="flex items-center justify-between p-4">

              {/* LEFT */}
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback>
                    {user.name[0]}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user.phone}
                  </p>
                </div>
              </div>

              {/* ROLE */}
              <div>
                <Select
                  value={user.role}
                  onValueChange={(value) =>
                    updateRole(user.id, value)
                  }
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* STATUS */}
              <div>
                <Badge variant={user.active ? "default" : "secondary"}>
                  {user.active ? "Enabled" : "Disabled"}
                </Badge>
                <Switch
                  className="ml-3"
                  checked={user.active}
                  onCheckedChange={() =>
                    toggleStatus(user.id)
                  }
                />
              </div>

              {/* ACTIONS */}
              <div className="flex gap-3">
                <Button variant="ghost" size="icon">
                  <UserCog size={16} />
                </Button>

                <Button variant="ghost" size="icon">
                  <Key size={16} />
                </Button>

                <Button variant="ghost" size="icon">
                  <Pencil size={16} />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteUser(user.id)}
                >
                  <Trash2 size={16} className="text-red-500" />
                </Button>
              </div>

            </CardContent>
          </Card>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filteredUsers.length === 0 && (
        <div className="text-center text-muted-foreground">
          No users found
        </div>
      )}

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Add User"
        description="Create a new user account"
        onSubmit={handleSubmitUser}
        submitLabel="Create"
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              placeholder="Full name"
              value={formUser.name}
              onChange={(e) => setFormUser({ ...formUser, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="user@example.com"
              value={formUser.email}
              onChange={(e) => setFormUser({ ...formUser, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              placeholder="+91 9876543210"
              value={formUser.phone}
              onChange={(e) => setFormUser({ ...formUser, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={formUser.role}
              onValueChange={(value) => setFormUser({ ...formUser, role: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}