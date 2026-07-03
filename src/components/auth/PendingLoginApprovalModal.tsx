import { AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PendingLoginApprovalModalProps {
  open: boolean;
  deviceInfo: {
    browser: string;
    os: string;
  };
  onApprove: () => void;
  onDeny: () => void;
  isProcessing?: boolean;
}

export const PendingLoginApprovalModal: React.FC<PendingLoginApprovalModalProps> = ({
  open,
  deviceInfo,
  onApprove,
  onDeny,
  isProcessing = false,
}) => {
  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-6 w-6 text-orange-500" />
            <DialogTitle className="text-xl">NEW LOGIN REQUEST</DialogTitle>
          </div>
          <DialogDescription className="text-center pt-4 space-y-4">
            <p className="font-semibold text-sm text-gray-700">
              A new login attempt has been detected from another device.
            </p>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-blue-700 font-semibold text-xs mb-1">REQUESTING DEVICE</p>
              <p className="text-blue-900 font-bold text-base">
                {deviceInfo.browser} - {deviceInfo.os}
              </p>
            </div>
            
            <p className="text-gray-600 text-sm">
              Approving this request will log you out from this device and allow the new device to login.
            </p>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex gap-3 mt-4">
          <Button 
            variant="outline" 
            onClick={onDeny}
            disabled={isProcessing}
            className="flex-1"
          >
            DENY
          </Button>
          <Button 
            onClick={onApprove}
            disabled={isProcessing}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {isProcessing ? 'APPROVING...' : 'APPROVE'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
