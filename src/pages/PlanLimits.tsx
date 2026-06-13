import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Gauge, Loader2, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ModalForm } from "@/components/common/ModalForm";
import {
  getMembershipPlans,
  updateMembershipPlan,
  MembershipPlan,
  PlanLimit,
} from "@/services/subscriptionService";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function PlanLimits() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingLimit, setEditingLimit] = useState<PlanLimit | null>(null);

  const [formData, setFormData] = useState({
    limit_name: "",
    limit_code: "",
    limit_value: 0,
  });

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const data = await getMembershipPlans();
      setPlans(data);
      if (selectedPlan) {
        const updated = data.find((p) => p.id === selectedPlan.id);
        if (updated) setSelectedPlan(updated);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to fetch plans",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleOpenModal = (limit?: PlanLimit) => {
    if (!selectedPlan) {
      toast({
        title: "No Plan Selected",
        description: "Please select a plan first.",
        variant: "destructive",
      });
      return;
    }
    if (limit) {
      setEditingLimit(limit);
      setFormData({
        limit_name: limit.limit_name || "",
        limit_code: limit.limit_code,
        limit_value: limit.limit_value,
      });
    } else {
      setEditingLimit(null);
      setFormData({ limit_name: "", limit_code: "", limit_value: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!formData.limit_code) {
      toast({
        title: "Validation Error",
        description: "Code is required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      let updatedLimits: PlanLimit[] = [];
      if (editingLimit) {
        // Update existing limit in the list
        updatedLimits = (selectedPlan.limits || []).map((l) =>
          l.limit_code === editingLimit.limit_code ? { ...formData } : l,
        );
      } else {
        // Add new limit to the list
        updatedLimits = [...(selectedPlan.limits || []), { ...formData }];
      }

      // Use the Membership Plan PATCH API to update limits
      await updateMembershipPlan(selectedPlan.id, { limits: updatedLimits });

      toast({
        title: "Success",
        description: "Plan limits updated successfully",
      });
      setIsModalOpen(false);
      fetchPlans();
    } catch (error: any) {
      console.error(
        "Update Limits Error:",
        error.response?.data || error.message,
      );
      toast({
        title: "Error",
        description: "Failed to update plan limits",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (limitCode: string) => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!confirm("Are you sure you want to remove this limit from the plan?"))
      return;

    try {
      const updatedLimits = (selectedPlan.limits || []).filter(
        (l) => l.limit_code !== limitCode,
      );
      await updateMembershipPlan(selectedPlan.id, { limits: updatedLimits });
      toast({ title: "Success", description: "Limit removed" });
      fetchPlans();
    } catch (error) {
      toast({
        title: "Error",
        description: "Delete failed",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plan Limits"
        description="Manage resource thresholds (e.g., Max Rooms) for each subscription plan."
        action={
          selectedPlan
            ? {
                label: "Add Limit",
                onClick: () => handleOpenModal(),
                icon: <Plus className="h-4 w-4" />,
              }
            : undefined
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Plan Selection Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">
            Select Plan
          </h3>
          <div className="space-y-2">
            {plans.map((plan, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.15, // stagger effect
                }}
                key={plan.id}
                onClick={() => setSelectedPlan(plan)}
                className={cn(
                  "p-4 rounded-2xl cursor-pointer border flex items-center gap-3 group",
                  selectedPlan?.id === plan.id
                    ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                    : "border-border   hover:border-primary/50 hover:bg-primary/10",
                )}
              >
                <div
                  className={cn(
                    "p-2 rounded-xl",
                    selectedPlan?.id === plan.id
                      ? "bg-card/20"
                      : "bg-slate-100",
                  )}
                >
                  <Building2 className="h-4 w-4 dark:text-black" />
                </div>
                <div>
                  {/* <p className="font-bold text-sm leading-tight dark:text-primary">{plan.name}</p> */}
                  <p
                    className={cn(
                      "font-bold text-sm leading-tight ",
                      selectedPlan?.id === plan.id
                        ? "text-white"
                        : "text-slate-600 dark:group-hover:text-slate-300 ",
                    )}
                  >
                    {plan.name}
                  </p>
                  <p
                    className={cn(
                      "text-[10px] font-medium uppercase",
                      selectedPlan?.id === plan.id
                        ? "text-white/70"
                        : "text-slate-400",
                    )}
                  >
                    {plan.plan_type}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Limits Display Area */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedPlan ? (
            <div className="grid gap-6 md:grid-cols-2">
              {(selectedPlan.limits || []).map((limit, index) => (
                <motion.div
                  key={limit.limit_code}
                  className=""
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.15, // stagger effect
                  }}
                >
                  <Card className="rounded-3xl border-border overflow-hidden group hover:shadow-lg transition-all">
                    <CardHeader className="bg-muted/50 border-b pb-4">
                      <div className="flex justify-between items-start">
                        <div className="p-2 rounded-xl bg-card border shadow-sm">
                          <Gauge className="h-5 w-5 text-purple-500" />
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg hover:bg-amber-100/70  dark:hover:bg-amber-600/80"
                            onClick={() => handleOpenModal(limit)}
                          >
                            <Pencil className="h-4 w-4 text-slate-400   dark:text-amber-200 " />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg hover:bg-red-100/70  dark:hover:bg-red-600/80"
                            onClick={() => handleDelete(limit.limit_code)}
                          >
                            <Trash2 className="h-4 w-4 text-red-400 hover:text-red-500  dark:text-slate-200" />
                          </Button>
                        </div>
                      </div>
                      <CardTitle className="mt-4 text-xl font-bold">
                        {limit.limit_name}
                      </CardTitle>
                      <CardDescription>
                        <code className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded uppercase">
                          {limit.limit_code}
                        </code>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">
                        Threshold
                      </span>
                      <span className="text-lg font-black text-foreground">
                        {limit.limit_value === -1
                          ? "Unlimited"
                          : limit.limit_value}
                      </span>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {(!selectedPlan.limits || selectedPlan.limits.length === 0) && (
                <div className="col-span-full py-20 text-center bg-muted dark:bg-slate-400 rounded-[3rem] border-2 border-dashed">
                  <Gauge className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-muted-foreground dark:text-slate-700 font-medium">
                    No limits configured for {selectedPlan.name}.
                  </p>
                  <Button
                    variant="link"
                    onClick={() => handleOpenModal()}
                    className="mt-2 font-bold text-primary"
                  >
                    Add the first limit
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center bg-muted/50 rounded-[3rem] border-2 border-dashed border-border">
              <div className="p-6 bg-card rounded-full shadow-sm mb-4">
                <Building2 className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                Select a Plan
              </h3>
              <p className="text-muted-foreground max-w-xs">
                Select a subscription plan from the sidebar to manage its
                resource limits.
              </p>
            </div>
          )}
        </div>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingLimit ? "Edit Limit" : "Add Limit"}
        description={`Configure resource threshold for ${selectedPlan?.name}`}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="limit_name">Limit Name</Label>
            <Input
              id="limit_name"
              value={formData.limit_name}
              onChange={(e) =>
                setFormData({ ...formData, limit_name: e.target.value })
              }
              placeholder="e.g., Maximum Room Capacity"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit_code">Limit Code *</Label>
            <Input
              id="limit_code"
              value={formData.limit_code}
              onChange={(e) =>
                setFormData({ ...formData, limit_code: e.target.value })
              }
              placeholder="e.g., max_rooms"
              disabled={!!editingLimit}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit_value">Value (-1 for Unlimited)</Label>
            <Input
              id="limit_value"
              type="number"
              value={formData.limit_value}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  limit_value: parseInt(e.target.value) || 0,
                })
              }
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
