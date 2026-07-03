import { useState } from 'react';
import { PendingLoginApprovalModal } from './PendingLoginApprovalModal';
import { usePendingLoginCheck } from '@/hooks/usePendingLoginCheck';
import { approveDevice, denyDevice } from '@/services/userService';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';

export const PendingLoginChecker: React.FC = () => {
  const { hasPending, deviceInfo, refresh } = usePendingLoginCheck(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const { logout } = useAuthStore();

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await approveDevice();
      
      toast({
        title: 'Device Approved',
        description: 'The new device has been approved. You will be logged out.',
        duration: 2000,
      });
      
      // Logout current device
      setTimeout(() => {
        logout();
      }, 1500);
    } catch (error: any) {
      console.error('Error approving device:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to approve device',
        variant: 'destructive',
      });
      setIsProcessing(false);
    }
  };

  const handleDeny = async () => {
    setIsProcessing(true);
    try {
      await denyDevice();
      
      toast({
        title: 'Request Denied',
        description: 'The login request has been denied.',
      });
      
      refresh();
    } catch (error: any) {
      console.error('Error denying device:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to deny device',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!hasPending || !deviceInfo) {
    return null;
  }

  return (
    <PendingLoginApprovalModal
      open={hasPending}
      deviceInfo={deviceInfo}
      onApprove={handleApprove}
      onDeny={handleDeny}
      isProcessing={isProcessing}
    />
  );
};
