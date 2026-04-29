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
    "      if (!window.proxy) return;",
    "      const proxyWindow = window.proxy;",
    "      const currentWindow = window;",
    "      const fromCurrent = currentWindow.__NUXT__;",
    "      const fromProxy = proxyWindow.__NUXT__;",
    "      if (fromCurrent && !fromProxy) {",
    "        proxyWindow.__NUXT__ = fromCurrent;",
    "      }",
    "      if (fromProxy && !fromCurrent) {",
    "        currentWindow.__NUXT__ = fromProxy;",
    "      }",
    "    } catch (_err) {}",
    "  };",
    "",
    "  const createDeffer = (hookName) => {",
    "    const d = new Promise((resolve) => {",
      "      let retried = 0;",
      "      const attach = () => {",
      "        if (window.proxy) {",
      "          window.proxy[`vite${hookName}`] = resolve;",
      "          return true;",
      "        }",
      "        return false;",
      "      };",
      "      if (attach()) return;",
      "      const timer = setInterval(() => {",
      "        retried += 1;",
      "        if (attach() || retried > 40) {",
      "          clearInterval(timer);",
      "        }",
      "      }, 50);",
    "    });",
    "    return (props) => d.then((fn) => fn(props));",
    "  };",
    "",
    "  const bootstrap = createDeffer('bootstrap');",
    "  const mount = createDeffer('mount');",
    "  const unmount = createDeffer('unmount');",
    "  const update = createDeffer('update');",
    "",
    `  window.qiankunName = ${JSON.stringify(QIANKUN_APP_NAME)};`,
    `  window[${JSON.stringify(QIANKUN_APP_NAME)}] = { bootstrap, mount, unmount, update };`,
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
    "        if (window.proxy) {",
    "          window.proxy.vitemount(() => Promise.resolve());",
    "          window.proxy.viteunmount(() => Promise.resolve());",
    "          window.proxy.vitebootstrap(() => Promise.resolve());",
    "          window.proxy.viteupdate(() => Promise.resolve());",
    "        }",
    "        console.error('[nuxt-app-a] lifecycle qiankun tidak ketemu setelah retry');",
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
