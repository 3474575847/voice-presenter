import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  isElectron: true,
  platform: process.platform,
  contentProtectionEnabled: true,
  getInfo: () => ipcRenderer.invoke("electron:get-info"),
});

export {};
