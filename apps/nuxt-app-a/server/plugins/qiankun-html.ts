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
    "  const createDeffer = (hookName) => {",
    "    const d = new Promise((resolve) => {",
    "      if (window.proxy) {",
    "        window.proxy[`vite${hookName}`] = resolve;",
    "      }",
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
    `  Promise.all([${importCalls.join(",")}]).finally(() => {`,
    "    const qiankunLifeCycle =",
    `      window.moudleQiankunAppLifeCycles && window.moudleQiankunAppLifeCycles[${JSON.stringify(QIANKUN_APP_NAME)}];`,
    "",
    "    if (qiankunLifeCycle && window.proxy) {",
    "      window.proxy.vitemount((props) => qiankunLifeCycle.mount(props));",
    "      window.proxy.viteunmount((props) => qiankunLifeCycle.unmount(props));",
    "      window.proxy.vitebootstrap(() => qiankunLifeCycle.bootstrap());",
    "      window.proxy.viteupdate((props) => qiankunLifeCycle.update(props));",
    "    }",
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

  if (withoutPreloads.includes("</head>")) {
    return withoutPreloads.replace("</head>", `${buildCompatScript(imports)}</head>`);
  }

  return `${buildCompatScript(imports)}${withoutPreloads}`;
};

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:response", (response, { event }) => {
    if (typeof response.body !== "string") return;
    if (!response.body.includes("<html")) return;
    if (!response.body.includes('id="__nuxt"')) return;

    response.body = injectQiankunCompat(response.body);
  });
});
