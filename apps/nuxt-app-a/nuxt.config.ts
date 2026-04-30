import qiankun from "vite-plugin-qiankun";

const patchNuxtRuntimeConfigGuard = () => ({
  name: "patch-nuxt-runtime-config-guard",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!id.includes("/node_modules/nuxt/dist/app/nuxt.js")) {
      return null;
    }

    const patched = code.replace(
      "const runtimeConfig = import.meta.server ? options.ssrContext.runtimeConfig : nuxtApp.payload.config;",
      "const runtimeConfig = import.meta.server ? options.ssrContext.runtimeConfig : (nuxtApp.payload.config || { public: {}, app: {} });"
    );

    return patched === code ? null : patched;
  }
});

export default defineNuxtConfig({
  ssr: false,
  app: {
    baseURL: "/apps/nuxt-app-a/"
  },
  nitro: {
    plugins: ["plugins/qiankun-html.ts"]
  },
  vite: {
    plugins: [patchNuxtRuntimeConfigGuard(), qiankun("nuxt-app-a", { useDevMode: true })],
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
