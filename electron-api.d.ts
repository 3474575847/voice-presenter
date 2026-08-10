interface ElectronAPI {
  isElectron: boolean;
  platform: string;
  contentProtectionEnabled: boolean;
  getInfo: () => Promise<{
    isElectron: boolean;
    platform: string;
    contentProtectionSupported: boolean;
  }>;
}

interface Window {
  electronAPI?: ElectronAPI;
}
