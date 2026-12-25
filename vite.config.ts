import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";

/**
 * Generates dist/sw.js with an exact precache list of all built bundles & icons
 * so the app (including lazy-loaded 3D Parts View) works 100% offline in a garage.
 */
function offlinePwaServiceWorkerPlugin(): Plugin {
  return {
    name: "offline-pwa-service-worker",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      if (!fs.existsSync(distDir)) return;

      const assetsDir = path.join(distDir, "assets");
      const assetFiles = fs.existsSync(assetsDir)
        ? fs.readdirSync(assetsDir).map((f) => `./assets/${f}`)
        : [];

      const precacheUrls = [
        "./",
        "./index.html",
        "./manifest.json",
        "./icon.svg",
        "./icon-192.png",
        "./icon-512.png",
        "./apple-touch-icon.png",
        ...assetFiles,
      ];

      const cacheVersion = `isg-m8-${Date.now()}`;
      const swSource = `// Auto-generated Offline Garage Service Worker
const CACHE_NAME = ${JSON.stringify(cacheVersion)};
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("isg-m8-") && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
`;
      fs.writeFileSync(path.join(distDir, "sw.js"), swSource, "utf8");
    },
  };
}

export default defineConfig({
  base: "./",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), offlinePwaServiceWorkerPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react")) {
            return "react-vendor";
          }
          if (id.includes("src/data/projects-")) {
            return "projects-data";
          }
          if (
            id.includes("src/data/bikes.json") ||
            id.includes("src/data/engines.json") ||
            id.includes("src/data/dtcs.json")
          ) {
            return "reference-data";
          }
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
