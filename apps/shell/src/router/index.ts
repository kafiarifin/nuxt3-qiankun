import { createRouter, createWebHistory } from "vue-router";
import { checkSession, sessionState } from "../stores/session";

const RootRedirect = () => import("../views/RootRedirect.vue");
const LoginView = () => import("../views/auth/LoginView.vue");
const RegisterView = () => import("../views/auth/RegisterView.vue");
const AppsLayout = () => import("../views/apps/AppsLayout.vue");
const AppsHome = () => import("../views/apps/AppsHome.vue");
const VueDashboardShell = () => import("../views/apps/VueDashboardShell.vue");
const MicroAppHostView = () => import("../views/apps/MicroAppHostView.vue");

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: RootRedirect },
    { path: "/auth/login", component: LoginView },
    { path: "/auth/register", component: RegisterView },
    {
      path: "/apps",
      component: AppsLayout,
      meta: { requiresAuth: true },
      children: [
        { path: "", component: AppsHome },
        { path: "vue-dashboard/:pathMatch(.*)*", component: VueDashboardShell },
        { path: "nuxt-app-a/:pathMatch(.*)*", component: MicroAppHostView },
        { path: "vue-app-b/:pathMatch(.*)*", component: MicroAppHostView },
        { path: "react-app-c/:pathMatch(.*)*", component: MicroAppHostView }
      ]
    }
  ]
});

router.beforeEach(async (to) => {
  if (to.path === "/") {
    const isValid = await checkSession();
    return isValid ? "/apps" : "/auth/login";
  }

  if (to.meta.requiresAuth) {
    if (!sessionState.isAuthenticated) {
      const isValid = await checkSession();
      if (!isValid) {
        return "/auth/login";
      }
    }
  }

  if ((to.path === "/auth/login" || to.path === "/auth/register") && sessionState.isAuthenticated) {
    return "/apps";
  }

  return true;
});

export default router;
