import { defineConfig, type Plugin } from "vite";

function useSourceHtmlInDev(): Plugin {
  return {
    name: "use-source-html-in-dev",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split("?")[0];
        if (
          url === "/" ||
          url === "/index.html" ||
          url === "/efootball/" ||
          url === "/efootball/index.html"
        ) {
          req.url = "/efootball/index.source.html";
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: "/efootball/",
  plugins: [useSourceHtmlInDev()],
  build: {
    rollupOptions: {
      input: "index.source.html",
    },
  },
});
