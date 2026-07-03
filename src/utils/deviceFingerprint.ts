// Device fingerprinting utility

export interface DeviceInfo {
  browser: string;
  os: string;
  platform: string;
  userAgent: string;
}

export const getDeviceId = (): string => {
  // Check if device ID already exists in localStorage
  let deviceId = localStorage.getItem('device_id');
  
  if (!deviceId) {
    // Generate new device ID
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('device_id', deviceId);
  }
  
  return deviceId;
};

export const getDeviceInfo = (): DeviceInfo => {
  const userAgent = navigator.userAgent;
  
  // Detect browser
  let browser = 'Unknown';
  if (userAgent.indexOf('Chrome') > -1) browser = 'Chrome';
  else if (userAgent.indexOf('Safari') > -1) browser = 'Safari';
  else if (userAgent.indexOf('Firefox') > -1) browser = 'Firefox';
  else if (userAgent.indexOf('Edge') > -1) browser = 'Edge';
  else if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) browser = 'Opera';
  
  // Detect OS
  let os = 'Unknown';
  if (userAgent.indexOf('Win') > -1) os = 'Windows';
  else if (userAgent.indexOf('Mac') > -1) os = 'MacOS';
  else if (userAgent.indexOf('Linux') > -1) os = 'Linux';
  else if (userAgent.indexOf('Android') > -1) os = 'Android';
  else if (userAgent.indexOf('iOS') > -1) os = 'iOS';
  
  // Get more specific Windows version
  if (os === 'Windows') {
    if (userAgent.indexOf('Windows NT 10.0') > -1) os = 'Windows 10';
    else if (userAgent.indexOf('Windows NT 11.0') > -1) os = 'Windows 11';
    else if (userAgent.indexOf('Windows NT 6.3') > -1) os = 'Windows 8.1';
    else if (userAgent.indexOf('Windows NT 6.2') > -1) os = 'Windows 8';
    else if (userAgent.indexOf('Windows NT 6.1') > -1) os = 'Windows 7';
  }
  
  return {
    browser,
    os,
    platform: navigator.platform,
    userAgent
  };
};

export const clearDeviceId = (): void => {
  localStorage.removeItem('device_id');
};
