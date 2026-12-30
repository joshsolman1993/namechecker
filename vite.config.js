import { defineConfig } from "vite";
import { fresh } from "./scripts/forum.js";
import { aiRoute, startLocal } from "./scripts/ai.js";
function attach(server) {
  startLocal(server.httpServer);
  server.middlewares.use("/api/radar-ai", aiRoute);
  server.middlewares.use("/api/classrules", async (req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    try {
      res.end(JSON.stringify(await fresh()));
    } catch {
      res.statusCode = 503;
      res.end("{}");
    }
  });
}
export default defineConfig({
  plugins: [
    {
      name: "classrules",
      configureServer: attach,
      configurePreviewServer: attach,
    },
  ],
});
