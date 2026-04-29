import { createApp, nextTick } from "vue";
import App from "./App.vue";
import router from "./router";
import "./style.css";
import { bootstrapSession } from "./stores/session";
import { registerQiankunApps } from "./qiankun/register";

const app = createApp(App);

app.use(router);

const bootstrap = async () => {
  app.mount("#app");
  await router.isReady();
  await nextTick();
  bootstrapSession();
  registerQiankunApps();
};

void bootstrap();
