import { BrowserWindow } from "electron";

interface WindowOptions {
  isDev: boolean;
  devUrl: string;
  preloadPath: string;
}

export function createPresenterWindow(options: WindowOptions): BrowserWindow {
  const win = new BrowserWindow({
    width: 400,
    height: 640,
    minWidth: 320,
    minHeight: 420,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    hasShadow: true,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: options.preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  win.setAlwaysOnTop(true, "screen-saver");

  try {
    win.setContentProtection(true);
  } catch {
    // Gracefully handle platforms where capture protection is unavailable.
  }

  const url = options.isDev
    ? `${options.devUrl}/presenter`
    : `app://local/presenter/index.html`;

  void win.loadURL(url);

  win.once("ready-to-show", () => {
    win.show();
  });

  if (options.isDev && process.env.ELECTRON_OPEN_DEVTOOLS === "true") {
    win.webContents.openDevTools({ mode: "detach" });
  }

  return win;
}
