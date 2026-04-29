import { defineConfig } from "vite";
import qiankun from "vite-plugin-qiankun";

const useDevMode = true;

const stripReactRefreshPreamblePlugin = () => ({
  name: "strip-react-refresh-preamble",
  enforce: "post" as const,
  transformIndexHtml(html: string) {
    return html.replace(
      /<script type="module">\s*import\s+\{\s*injectIntoGlobalHook\s*\}\s+from\s+"\/@react-refresh";[\s\S]*?<\/script>/,
      ""
    );
  }
});

export default defineConfig({
  plugins: [stripReactRefreshPreamblePlugin(), qiankun("react-app-c", { useDevMode })],
  esbuild: {
    jsx: "automatic"
  },
  server: {
    port: 3103,
    cors: true,
    origin: "http://localhost:3103",
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
    }
  }
});
