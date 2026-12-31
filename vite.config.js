import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import repos from "./api/repos.js";
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "core", test: /three\.core\.js/, priority: 10 },
            { name: "three", test: /node_modules[\\/]three[\\/]/ },
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: "fiber",
              test: /node_modules[\\/](@react-three|three-stdlib|react-reconciler)[\\/]/,
            },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: "github",
      configureServer(server) {
        server.middlewares.use("/api/repos", (req, res) => {
          res.status = (n) => {
            res.statusCode = n;
            return res;
          };
          res.json = (x) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(x));
          };
          return repos(req, res);
        });
      },
    },
  ],
});
