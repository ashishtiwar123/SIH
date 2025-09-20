const express = require("express");
const fs = require("fs");
const path = require("path");
const { createServer, createLogger } = require("vite");
const viteConfig = require("../vite.config");

const logger = createLogger();
const error = logger.error;

// Filter noisy vite errors
logger.error = (msg, options) => {
  if (msg.includes("WebSocket server error")) return;
  if (msg.includes("[TypeScript] Found 0 errors")) return;
  error(msg, options);
};

/**
 * Setup Vite in middleware mode (development only)
 */
async function setupVite(app) {
  const vite = await createServer({
    ...viteConfig,
    configFile: false,
    server: { middlewareMode: true },
    appType: "custom",
    customLogger: logger,
  });

  // Attach Vite's connect instance as middleware
  app.use(vite.middlewares);

  return vite;
}

/**
 * Serve built frontend (production only)
 */
function serveStatic(app) {
  const distPath = path.resolve("client/dist");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find build directory at: ${distPath}. Run "npm run build" first.`
    );
  }

  app.use("/", express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

/**
 * Simple logger with timestamps
 */
function log(message) {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  console.log(`${formattedTime} [express] ${message}`);
}

module.exports = {
  setupVite,
  serveStatic,
  log,
};
