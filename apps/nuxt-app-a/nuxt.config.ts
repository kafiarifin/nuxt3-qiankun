import qiankun from "vite-plugin-qiankun";

export default defineNuxtConfig({
  ssr: false,
  app: {
    baseURL: "/apps/nuxt-app-a/"
  },
  nitro: {
    plugins: ["plugins/qiankun-html.ts"]
  },
  vite: {
    plugins: [qiankun("nuxt-app-a", { useDevMode: true })],
    server: {
      cors: true,
      origin: "http://localhost:3101",
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
      }
    }
  },
  compatibilityDate: "2025-03-01"
});
