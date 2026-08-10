import { app, BrowserWindow, ipcMain, shell, protocol, net } from "electron";
import path from "path";
import { createAudienceWindow } from "./windows/audienceWindow";
import { createPresenterWindow } from "./windows/presenterWindow";

// Register 'app' protocol scheme as secure and supporting fetch before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      bypassCSP: true,
      corsEnabled: true,
    },
  },
]);

const isDev = process.env.NODE_ENV === "development";
const DEV_URL = process.env.ELECTRON_DEV_URL ?? "http://localhost:3000";

let presenterWindow: BrowserWindow | null = null;
let audienceWindow: BrowserWindow | null = null;

function getPreloadPath(): string {
  return path.join(__dirname, "preload.js");
}

function createWindows(): void {
  presenterWindow = createPresenterWindow({
    isDev,
    devUrl: DEV_URL,
    preloadPath: getPreloadPath(),
  });

  audienceWindow = createAudienceWindow({
    isDev,
    devUrl: DEV_URL,
    preloadPath: getPreloadPath(),
  });
}

app.whenReady().then(() => {
  // Set up custom secure 'app://' protocol to load production assets securely
  protocol.handle("app", (request) => {
    const url = request.url;
    let urlPath = decodeURIComponent(new URL(url).pathname);
    if (urlPath === "/" || urlPath === "") {
      urlPath = "/index.html";
    }
    const filePath = path.join(__dirname, "../out", urlPath);
    return net.fetch(`file://${filePath}`);
  });

  createWindows();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindows();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("electron:get-info", () => ({
  isElectron: true,
  platform: process.platform,
  contentProtectionSupported: process.platform === "darwin" || process.platform === "win32",
}));

app.on("web-contents-created", (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
});

export { presenterWindow, audienceWindow };
