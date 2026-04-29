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

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:html", (html, { event }) => {
    if (!import.meta.dev) return;
    if (!event.path.startsWith("/apps/nuxt-app-a")) return;

    const moduleScriptRegex = /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>/;
    const imports: string[] = [];

    html.head = html.head.filter((tag) => {
      const match = tag.match(moduleScriptRegex);
      if (!match) return true;
      imports.push(match[1]);
      return false;
    });

    if (imports.length > 0) {
      html.head.push(buildCompatScript(imports));
    }
  });

  nitroApp.hooks.hook("render:response", (response, { event }) => {
    if (!import.meta.dev) return;
    if (!event.path.startsWith("/apps/nuxt-app-a")) return;
    if (typeof response.body !== "string") return;

    const contentType = String(response.headers["content-type"] || "");
    if (!contentType.includes("text/html") && !response.body.includes("<!DOCTYPE html>")) {
      return;
    }

    if (response.body.includes("window['nuxt-app-a']") || response.body.includes('window["nuxt-app-a"]')) {
      return;
    }

    const moduleScriptRegex = /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>/g;
    const imports: string[] = [];

    const strippedHtml = response.body.replace(moduleScriptRegex, (_full, src: string) => {
      imports.push(src);
      return "";
    });

    if (!imports.length) return;

    response.body = strippedHtml.replace("</head>", `${buildCompatScript(imports)}</head>`);
  });
});
