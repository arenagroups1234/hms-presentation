import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  UploadCloud,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ModalForm } from "@/components/common/ModalForm";
import { Switch } from "@/components/ui/switch";
import {
  getMembershipPlans,
  updateMembershipPlan,
  MembershipPlan,
  PlanFeature,
} from "@/services/subscriptionService";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const FEATURES_TO_IMPORT = [
  "AdjustmentTypeEnum",
  "AppModel",
  "Attendance",
  "AttendanceLog",
  "AttendanceStatusEnum",
  "BlankEnum",
  "Booking",
  "BookingRoom",
  "BookingStatusEnum",
  "ChangePassword",
  "FoodTypeEnum",
  "GlobalOrganization",
  "Guest",
  "Hotel",
  "HotelImage",
  "HotelSettings",
  "IdTypeEnum",
  "InventoryItem",
  "Invoice",
  "InvoiceStatusEnum",
  "InvoiceTypeEnum",
  "LevelEnum",
  "Login",
  "MenuCategory",
  "MenuItem",
  "MenuItemImage",
  "MenuItemLabel",
  "MethodEnum",
  "Notification",
  "NullEnum",
  "OrganizationDelegatedModule",
  "OrganizationRegistration",
  "OrganizationSubscription",
  "OrganizationUpdate",
  "PatchedAttendance",
  "PatchedBooking",
  "PatchedGlobalOrganization",
  "PatchedHotel",
  "PatchedInventoryItem",
  "PatchedInvoice",
  "PatchedMenuCategory",
  "PatchedMenuItem",
  "PatchedNotification",
  "PatchedOrganizationDelegatedModule",
  "PatchedOrganizationSubscription",
  "PatchedOrganizationUpdate",
  "PatchedPayroll",
  "PatchedProfileUpdate",
  "PatchedRestaurant",
  "PatchedRestaurantTable",
  "PatchedRole",
  "PatchedRoleModelPermission",
  "PatchedRoom",
  "PatchedRoomMaintenance",
  "PatchedRoomType",
  "PatchedSalaryStructure",
  "PatchedShift",
  "PatchedStaff",
  "PatchedStaffRole",
  "PatchedSubscriptionPlan",
  "PatchedSuperAdminHotel",
  "PatchedSuperAdminNotification",
  "PatchedSuperAdminOrganization",
  "PatchedSuperAdminOrganizationMembership",
  "PatchedSuperAdminOrganizationSubscription",
  "PatchedSuperAdminPlanFeature",
  "PatchedSuperAdminPlanLimit",
  "PatchedSuperAdminRestaurant",
  "PatchedSuperAdminRole",
  "PatchedSuperAdminSubscriptionPlan",
  "PatchedSuperAdminUser",
  "PatchedTableReservation",
  "PatchedUser",
  "Payment",
  "Payroll",
  "PayrollAdjustment",
  "PayrollStatusEnum",
  "PermissionType",
  "PlanFeature",
  "PlanLimit",
  "PlanTypeEnum",
  "ProfileUpdate",
  "RazorpayOrder",
  "Restaurant",
  "RestaurantFeature",
  "RestaurantImage",
  "RestaurantTable",
  "RestaurantTableStatusEnum",
  "Role",
  "RoleModelPermission",
  "Room",
  "RoomAmenity",
  "RoomImage",
  "RoomMaintenance",
  "RoomMaintenanceStatusEnum",
  "RoomStatusEnum",
  "RoomType",
  "SalaryStructure",
  "SalaryTypeEnum",
  "Shift",
  "Staff",
  "StaffRole",
  "SubscriptionCheckout",
  "SubscriptionCheckoutStatusEnum",
  "SubscriptionPlan",
  "SuperAdminDashboard",
  "SuperAdminHotel",
  "SuperAdminNotification",
  "SuperAdminOrganization",
  "SuperAdminOrganizationCreate",
  "SuperAdminOrganizationMembership",
  "SuperAdminOrganizationSubscription",
  "SuperAdminPlanFeature",
  "SuperAdminPlanLimit",
  "SuperAdminRestaurant",
  "SuperAdminRole",
  "SuperAdminSubscriptionPlan",
  "SuperAdminUser",
  "SuperadminResetPassword",
  "TableReservation",
  "TableReservationStatusEnum",
  "User",
];

export default function PlanFeatures() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingFeature, setEditingFeature] = useState<PlanFeature | null>(
    null,
  );

  const [formData, setFormData] = useState({
    feature_name: "",
    feature_code: "",
    is_enabled: true,
  });

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const data = await getMembershipPlans();
      setPlans(data);
      if (selectedPlan) {
        const updated = data.find((p) => p.id === selectedPlan.id);
        if (updated) setSelectedPlan(updated);
      } else if (data.length > 0) {
        setSelectedPlan(data[0]);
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

  const handleOpenModal = (feature?: PlanFeature) => {
    if (!selectedPlan) {
      toast({
        title: "No Plan Selected",
        description: "Please select a plan first.",
        variant: "destructive",
      });
      return;
    }
    if (feature) {
      setEditingFeature(feature);
      setFormData({
        feature_name: feature.feature_name,
        feature_code: feature.feature_code,
        is_enabled: feature.is_enabled,
      });
    } else {
      setEditingFeature(null);
      setFormData({ feature_name: "", feature_code: "", is_enabled: true });
    }
    setIsModalOpen(true);
  };

  const handleBulkImport = async () => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (
      !confirm(
        `Import ${FEATURES_TO_IMPORT.length} features to ${selectedPlan.name}?`,
      )
    )
      return;

    try {
      setIsSubmitting(true);
      const existingCodes = new Set(
        (selectedPlan.features || []).map((f) => f.feature_code.toLowerCase()),
      );
      const newFeatures = FEATURES_TO_IMPORT.filter(
        (name) => !existingCodes.has(name.toLowerCase()),
      ).map((name) => ({
        feature_name: name.replace(/([A-Z])/g, " $1").trim(),
        feature_code: name.toLowerCase(),
        is_enabled: true,
      }));

      if (newFeatures.length === 0) {
        toast({
          title: "No new features",
          description: "All features already exist in this plan.",
        });
        return;
      }

      const updatedFeatures = [
        ...(selectedPlan.features || []),
        ...newFeatures,
      ];
      await updateMembershipPlan(selectedPlan.id, {
        features: updatedFeatures,
      });

      toast({
        title: "Bulk Import Success",
        description: `${newFeatures.length} features added to ${selectedPlan.name}.`,
      });
      fetchPlans();
    } catch (error) {
      toast({ title: "Import Failed", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!formData.feature_name || !formData.feature_code) {
      toast({
        title: "Validation Error",
        description: "Name and Code are required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      let updatedFeatures: PlanFeature[] = [];
      if (editingFeature) {
        updatedFeatures = (selectedPlan.features || []).map((f) =>
          f.feature_code === editingFeature.feature_code ? { ...formData } : f,
        );
      } else {
        updatedFeatures = [...(selectedPlan.features || []), { ...formData }];
      }

      await updateMembershipPlan(selectedPlan.id, {
        features: updatedFeatures,
      });
      toast({
        title: "Success",
        description: "Plan features updated successfully",
      });
      setIsModalOpen(false);
      fetchPlans();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update plan features",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (featureCode: string) => {
    if (!selectedPlan || !selectedPlan.id) return;
    if (!confirm("Are you sure you want to remove this feature from the plan?"))
      return;

    try {
      const updatedFeatures = (selectedPlan.features || []).filter(
        (f) => f.feature_code !== featureCode,
      );
      await updateMembershipPlan(selectedPlan.id, {
        features: updatedFeatures,
      });
      toast({ title: "Success", description: "Feature removed" });
      fetchPlans();
    } catch (error) {
      toast({
        title: "Error",
        description: "Delete failed",
        variant: "destructive",
      });
    }
  };

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 20,
    },
    show: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plan Features"
        description="Enable or disable specific features for each subscription plan."
        action={
          selectedPlan
            ? {
                label: "Add Feature",
                onClick: () => handleOpenModal(),
                icon: <Plus className="h-4 w-4" />,
              }
            : undefined
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">
              Select Plan
            </h3>
          </div>
          <div className="space-y-2">
            {plans.map((plan,index) => (
              <motion.div initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.15, // stagger effect
                  }}
                key={plan.id}
                onClick={() => setSelectedPlan(plan)}
                className={cn(
                  "p-4 rounded-2xl cursor-pointer border flex items-center gap-3",
                  selectedPlan?.id === plan.id
                    ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 dark:shadow-primary/10"
                    : "bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/50",
                )}
              >
                <div
                  className={cn(
                    "p-2.5 rounded-xl transition-colors",
                    selectedPlan?.id === plan.id
                      ? "bg-white/10"
                      : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500",
                  )}
                >
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className={cn(
                    "font-bold text-sm leading-tight transition-colors",
                    selectedPlan?.id === plan.id ? "text-white" : "text-slate-900 dark:text-slate-100"
                  )}>{plan.name}</p>
                  <p
                    className={cn(
                      "text-[10px] font-black uppercase mt-0.5 transition-colors",
                      selectedPlan?.id === plan.id
                        ? "text-white/80"
                        : "text-slate-400 dark:text-slate-500",
                    )}
                  >
                    {plan.plan_type}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          {selectedPlan && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-green-600/90 rounded-[1rem] text-white shadow-xl ">
              <div>
                <h3 className="text-xl font-black tracking-tight">
                  {selectedPlan.name} Features
                </h3>
                <p className="text-white text-sm font-medium">
                  Currently managing {(selectedPlan.features || []).length}{" "}
                  active modules
                </p>
              </div>
              <div className="flex gap-3 mt-4 sm:mt-0">
                <Button
                  variant="secondary"
                  className="rounded-xl font-bold gap-2"
                  onClick={handleBulkImport}
                  disabled={isSubmitting}
                >
                  <UploadCloud className="h-4 w-4" />
                  Bulk Import Models
                </Button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedPlan ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {(selectedPlan.features || []).map((feature, index) => (
                <motion.div
                  className=""
                  key={`${selectedPlan.id}-${feature.feature_code}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.15, // stagger effect
                  }}
                >
                  <Card
                    key={feature.feature_code}
                    className="rounded-3xl border-slate-200 dark:border-slate-800 overflow-hidden group hover:shadow-lg transition-all bg-white dark:bg-slate-900"
                  >
                    <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b dark:border-slate-800 pb-4">
                      <div className="flex justify-between items-start">
                        <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800">
                          {feature.is_enabled ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          ) : (
                            <XCircle className="h-5 w-5 text-slate-300 dark:text-slate-700" />
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            onClick={() => handleOpenModal(feature)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                            onClick={() => handleDelete(feature.feature_code)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <CardTitle className="mt-4 text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">
                        {feature.feature_name}
                      </CardTitle>
                      <CardDescription>
                        <code className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded uppercase tracking-wider font-bold">
                          {feature.feature_code}
                        </code>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">
                        Access Level
                      </span>
                      <Badge
                        className={cn(
                          "rounded-lg px-3 py-1 text-[10px] font-black uppercase shadow-sm",
                          feature.is_enabled
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800",
                        )}
                        variant="outline"
                      >
                        {feature.is_enabled ? "Active" : "Disabled"}
                      </Badge>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {(!selectedPlan.features ||
                selectedPlan.features.length === 0) && (
                <div className="col-span-full py-24 text-center bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 border dark:border-slate-800">
                    <UploadCloud className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                  </div>
                  <h4 className="text-xl font-black text-slate-900 dark:text-slate-100 mb-2">
                    Initialize Features
                  </h4>
                  <p className="text-slate-400 dark:text-slate-500 font-medium max-w-xs mx-auto mb-8">
                    No features configured for this plan. Import global models
                    or add manually.
                  </p>
                  <Button
                    onClick={handleBulkImport}
                    className="rounded-2xl h-14 px-8 font-black bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 shadow-xl shadow-slate-200 dark:shadow-none"
                  >
                    Run Bulk Import
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center bg-slate-50/50 dark:bg-slate-900/50 rounded-[4rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
              <div className="p-8 bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm mb-6 border dark:border-slate-800">
                <Building2 className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-2">
                Ecosystem Configuration
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm font-medium">
                Select a subscription plan from the left panel to manage its
                localized feature matrix and service modules.
              </p>
            </div>
          )}
        </div>
      </div>

      <ModalForm
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingFeature ? "Edit Feature" : "Add Feature"}
        description={`Configure localized module for ${selectedPlan?.name}`}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 dark:text-slate-300">Display Name</Label>
            <Input
              value={formData.feature_name}
              onChange={(e) =>
                setFormData({ ...formData, feature_name: e.target.value })
              }
              placeholder="e.g. WhatsApp Alerts"
              className="h-12 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 dark:text-slate-300">Internal Code</Label>
            <Input
              value={formData.feature_code}
              onChange={(e) =>
                setFormData({ ...formData, feature_code: e.target.value })
              }
              placeholder="e.g. whatsapp_alert"
              disabled={!!editingFeature}
              className="h-12 rounded-xl font-mono uppercase text-xs"
            />
          </div>
          <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <Label className="font-black">Enabled Status</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Toggle visibility for organizations on this plan.
              </p>
            </div>
            <Switch
              checked={formData.is_enabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, is_enabled: checked })
              }
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
