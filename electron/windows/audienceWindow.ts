import { BrowserWindow, screen } from "electron";
import path from "path";

interface WindowOptions {
  isDev: boolean;
  devUrl: string;
  preloadPath: string;
}

export function createAudienceWindow(options: WindowOptions): BrowserWindow {
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;

  const win = new BrowserWindow({
    width,
    height,
    show: false,
    fullscreen: false,
    backgroundColor: "#020617",
    webPreferences: {
      preload: options.preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  const url = options.isDev
    ? `${options.devUrl}/audience`
    : `file://${path.join(__dirname, "../out/audience/index.html")}`;

  void win.loadURL(url);

  win.once("ready-to-show", () => {
    win.show();
  });

  return win;
}
