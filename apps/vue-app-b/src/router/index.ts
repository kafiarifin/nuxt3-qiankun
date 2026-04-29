import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import DetailView from "../views/DetailView.vue";

const resolveBase = () => {
  if (window.location.pathname.startsWith("/apps/vue-app-b")) {
    return "/apps/vue-app-b";
  }

  if (window.__POWERED_BY_QIANKUN__) {
    return "/apps/vue-app-b";
  }

  return "/";
};

export const createAppRouter = () =>
  createRouter({
    history: createWebHistory(resolveBase()),
    routes: [
      { path: "/", component: HomeView },
      { path: "/detail", component: DetailView }
    ]
  });
