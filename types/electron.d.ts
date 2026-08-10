export interface ElectronAPI {
  isElectron: boolean;
  platform: string;
  contentProtectionEnabled: boolean;
  getInfo: () => Promise<{
    isElectron: boolean;
    platform: string;
    contentProtectionSupported: boolean;
  }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
