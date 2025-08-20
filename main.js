const { app, BrowserWindow, globalShortcut, screen } = require("electron");
const path = require("node:path");
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const expressApp = express();
const PORT = process.env.PORT || 3300;

expressApp.use(cors());
expressApp.use(bodyParser.json());

let mainWindow = null;

expressApp.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

expressApp.use((req, res, next) => {
  console.warn(`Unhandled request: ${req.method} ${req.url}`);
  res.status(404).json({ error: "Route not found" });
});

let server = null;
const startServer = () => {
  server = expressApp.listen(PORT, () => {
    console.log(`Companion Server running on Port: ${PORT}`);
  });
};

const createMainWindow = () => {
  // app.dock.setIcon(path.join(__dirname, 'assets', 'app-icon.icns')); 
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const winWidth = 400;
  const winHeight = 300;

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    x: width - winWidth - 30,   // align right
    y: height - winHeight, // align bottom

  
    // icon: __dirname + '/assets/app-icon.icns'

    frame: false,         // removes title bar and window controls
    transparent: true,    // allows transparency
    alwaysOnTop: false,    // optional: keep above other windows
    resizable: false,     // optional: prevent resizing
    hasShadow: false,     // optional: no drop shadow
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }

  });

  mainWindow.loadFile("index.html");

  // Show devtools
  // mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  // startServer();
  createMainWindow();

  app.on("activate", () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });

    // globalShortcut.register("CommandOrControl+Alt+S", () => {
    globalShortcut.register("CommandOrControl+Alt+P", () => {
      // if (mainWindow.isVisible()) {
      //   mainWindow.hide();
      // } else {
        mainWindow.show();
        mainWindow.focus();
        mainWindow.webContents.send("paste-clipboard");
      // }
    });
});

// Quit when all windows are closed, except on macOS.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("quit", () => {
  if (server) {
    server.close();
  }
});


app.on("will-quit", () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

// debug
// startServer();