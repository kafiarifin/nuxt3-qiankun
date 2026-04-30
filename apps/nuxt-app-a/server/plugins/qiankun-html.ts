const QIANKUN_APP_NAME = "nuxt-app-a";
const MICRO_ORIGIN = "http://localhost:3101";

const buildCompatScript = (imports: string[]) => {
  const importCalls = imports.map((src) => {
    const absoluteSrc = src.startsWith("http") ? src : `${MICRO_ORIGIN}${src}`;
    return `import(${JSON.stringify(absoluteSrc)})`;
  });

  return [
    "<script>",
    "(() => {",
    "  const syncNuxtRuntimeConfig = () => {",
    "    try {",
    "      const currentWindow = window;",
    "      const proxyWindow = window.proxy;",
    "      const appId = document.querySelector('[data-nuxt-data]')?.getAttribute('data-nuxt-data') || 'nuxt-app';",
    "      if (proxyWindow?.__POWERED_BY_QIANKUN__) {",
    "        currentWindow.__POWERED_BY_QIANKUN__ = true;",
    "      }",
    "      if (proxyWindow?.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ && !currentWindow.__INJECTED_PUBLIC_PATH_BY_QIANKUN__) {",
    "        currentWindow.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ = proxyWindow.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;",
    "      }",
    "      const ensureConfigShape = (targetWindow) => {",
    "        if (!targetWindow) return;",
    "        const configSource = currentWindow.__NUXT__?.config || proxyWindow?.__NUXT__?.config || {};",
    "        const stableConfig = {",
    "          public: configSource.public || {},",
    "          app: configSource.app || {}",
    "        };",
    "",
    "        if (!targetWindow.__NUXT__ || typeof targetWindow.__NUXT__ !== 'object') {",
    "          targetWindow.__NUXT__ = {};",
    "        }",
    "",
    "        const payload = targetWindow.__NUXT__;",
    "        try {",
    "          Object.defineProperty(payload, 'config', {",
    "            configurable: true,",
    "            enumerable: true,",
    "            get: () => stableConfig,",
    "            set: (nextConfig) => {",
    "              if (!nextConfig || typeof nextConfig !== 'object') return;",
    "              stableConfig.public = nextConfig.public || stableConfig.public;",
    "              stableConfig.app = nextConfig.app || stableConfig.app;",
    "            }",
    "          });",
    "        } catch (_err) {",
    "          payload.config = stableConfig;",
    "        }",
    "",
    "        if (!payload.config.public) payload.config.public = stableConfig.public;",
    "        if (!payload.config.app) payload.config.app = stableConfig.app;",
    "",
    "        if (!payload[appId] || typeof payload[appId] !== 'object') payload[appId] = {};",
    "        payload[appId].config = payload.config;",
    "      };",
    "",
    "      ensureConfigShape(currentWindow);",
    "      ensureConfigShape(proxyWindow);",
    "      ensureConfigShape(globalThis);",
    "      ensureConfigShape(self);",
    "",
    "      if (proxyWindow) {",
    "        const fromCurrent = currentWindow.__NUXT__;",
    "        const fromProxy = proxyWindow.__NUXT__;",
    "        if (fromCurrent && !fromProxy) {",
    "          proxyWindow.__NUXT__ = fromCurrent;",
    "        }",
    "        if (fromProxy && !fromCurrent) {",
    "          currentWindow.__NUXT__ = fromProxy;",
    "        }",
    "        if (currentWindow.__NUXT__?.config && !proxyWindow.__NUXT__?.config) {",
    "          proxyWindow.__NUXT__.config = currentWindow.__NUXT__.config;",
    "        }",
    "        if (proxyWindow.__NUXT__?.config && !currentWindow.__NUXT__?.config) {",
    "          currentWindow.__NUXT__.config = proxyWindow.__NUXT__.config;",
    "        }",
    "        if (currentWindow.__NUXT__?.[appId]?.config && !proxyWindow.__NUXT__?.[appId]?.config) {",
    "          proxyWindow.__NUXT__[appId].config = currentWindow.__NUXT__[appId].config;",
    "        }",
    "        if (proxyWindow.__NUXT__?.[appId]?.config && !currentWindow.__NUXT__?.[appId]?.config) {",
    "          currentWindow.__NUXT__[appId].config = proxyWindow.__NUXT__[appId].config;",
    "        }",
    "      }",
    "    } catch (_err) {}",
    "  };",
    "",
    "  const createDeffer = (hookName, fallbackToNoop = false) => {",
    "    const d = new Promise((resolve) => {",
    "      let settled = false;",
    "      const safeResolve = (fn) => {",
    "        if (settled) return;",
    "        settled = true;",
    "        if (typeof fn === 'function') {",
    "          resolve(fn);",
    "          return;",
    "        }",
    "        resolve(() => Promise.resolve());",
    "      };",
    "      let retried = 0;",
    "      const attach = () => {",
    "        if (window.proxy) {",
    "          window.proxy[`vite${hookName}`] = safeResolve;",
    "          return true;",
    "        }",
    "        return false;",
    "      };",
    "      if (attach()) return;",
      "      const timer = setInterval(() => {",
      "        retried += 1;",
    "        if (attach()) {",
    "          clearInterval(timer);",
    "          return;",
    "        }",
    "        if (retried > 40) {",
    "          if (fallbackToNoop) {",
    "            safeResolve(() => Promise.resolve());",
    "          }",
    "          clearInterval(timer);",
    "        }",
    "      }, 50);",
    "    });",
    "    return (props) => d.then((fn) => fn(props));",
    "  };",
    "",
    "  const bootstrap = createDeffer('bootstrap', true);",
    "  const mount = createDeffer('mount');",
    "  const unmount = createDeffer('unmount');",
    "  const update = createDeffer('update');",
    "",
    `  window.qiankunName = ${JSON.stringify(QIANKUN_APP_NAME)};`,
    `  window[${JSON.stringify(QIANKUN_APP_NAME)}] = { bootstrap, mount, unmount, update };`,
    "  if (window.proxy) {",
    `    window.proxy.qiankunName = ${JSON.stringify(QIANKUN_APP_NAME)};`,
    "  }",
    "",
    "  syncNuxtRuntimeConfig();",
    `  Promise.all([${importCalls.join(",")}]).finally(() => {`,
    "    syncNuxtRuntimeConfig();",
    "    const bindLifecycle = () => {",
    "    const qiankunLifeCycle =",
    `      window.moudleQiankunAppLifeCycles && window.moudleQiankunAppLifeCycles[${JSON.stringify(QIANKUN_APP_NAME)}];`,
    "",
    "      if (qiankunLifeCycle && window.proxy) {",
    "        window.proxy.vitemount((props) => qiankunLifeCycle.mount(props));",
    "        window.proxy.viteunmount((props) => qiankunLifeCycle.unmount(props));",
    "        window.proxy.vitebootstrap(() => qiankunLifeCycle.bootstrap());",
    "        window.proxy.viteupdate((props) => qiankunLifeCycle.update(props));",
    "        return true;",
    "      }",
    "      return false;",
    "    };",
    "",
    "    if (bindLifecycle()) return;",
    "    let retries = 0;",
    "    const timer = setInterval(() => {",
    "      syncNuxtRuntimeConfig();",
    "      retries += 1;",
    "      if (bindLifecycle()) {",
    "        clearInterval(timer);",
    "        return;",
    "      }",
    "      if (retries > 40) {",
    "        clearInterval(timer);",
    "      }",
    "    }, 50);",
    "  });",
    "})();",
    "</script>"
  ].join("\n");
};

const injectQiankunCompat = (html: string) => {
  if (html.includes("window['nuxt-app-a']") || html.includes('window["nuxt-app-a"]')) {
    return html;
  }

  const moduleScriptRegex = /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>/g;
  const imports: string[] = [];

  const withoutModuleScripts = html.replace(moduleScriptRegex, (_full, src: string) => {
    imports.push(src);
    return "";
  });

  if (!imports.length) {
    return html;
  }

  const withoutPreloads = withoutModuleScripts.replace(
    /<link\b[^>]*rel=["']modulepreload["'][^>]*>/g,
    ""
  );

  // Nuxt runtimeConfig diserialisasi pada script inline di body.
  // Karena itu lifecycle loader qiankun harus dieksekusi setelah script body selesai.
  if (withoutPreloads.includes("</body>")) {
    return withoutPreloads.replace("</body>", `${buildCompatScript(imports)}</body>`);
  }

  if (withoutPreloads.includes("</head>")) {
    return withoutPreloads.replace("</head>", `${buildCompatScript(imports)}</head>`);
  }

  return `${withoutPreloads}${buildCompatScript(imports)}`;
};

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:response", (response, { event }) => {
    if (typeof response.body !== "string") return;
    if (!response.body.includes("<html")) return;
    if (!response.body.includes('id="__nuxt"')) return;

    response.body = injectQiankunCompat(response.body);
  });
});
