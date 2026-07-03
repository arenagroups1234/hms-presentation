import { AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface WaitingForApprovalModalProps {
  open: boolean;
  deviceInfo: {
    browser: string;
    os: string;
  };
  onCancel: () => void;
}

export const WaitingForApprovalModal: React.FC<WaitingForApprovalModalProps> = ({
  open,
  deviceInfo,
  onCancel,
}) => {
  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-6 w-6 text-orange-500 animate-pulse" />
            <DialogTitle className="text-xl">WAITING FOR ADMIN APPROVAL</DialogTitle>
          </div>
          <DialogDescription className="text-center pt-4 space-y-4">
            <p className="font-semibold text-sm">
              SIMULTANEOUS LOGIN RESTRICTION IS ACTIVE. ONLY ONE ACTIVE DEVICE SESSION IS PERMITTED.
            </p>
            
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <p className="text-orange-700 font-semibold text-xs mb-1">PENDING DEVICE AUTHORIZATION</p>
              <p className="text-orange-900 font-bold text-base">
                {deviceInfo.browser} - {deviceInfo.os}
              </p>
            </div>
            
            <p className="text-gray-500 text-xs italic">
              PLEASE APPROVE THIS REQUEST FROM THE USER LIST DASHBOARD IN YOUR ACTIVE SESSION.
            </p>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-center mt-4">
          <Button 
            variant="outline" 
            onClick={onCancel}
            className="w-full"
          >
            CANCEL REQUEST
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
