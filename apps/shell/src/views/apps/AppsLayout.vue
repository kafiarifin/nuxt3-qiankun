<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import NotificationCenter from "../../components/NotificationCenter.vue";
import { logout, sessionState, setLocale, setTheme } from "../../stores/session";

const router = useRouter();

const user = computed(() => sessionState.context.userProfile);

const doLogout = () => {
  logout();
  router.push("/auth/login");
};

const currentTheme = computed(() => sessionState.context.theme);
const currentLocale = computed(() => sessionState.context.locale);
</script>

<template>
  <div class="page-wrap grid">
    <header class="card grid">
      <div class="row" style="justify-content: space-between;">
        <h2>Shell Qiankun</h2>
        <div class="row">
          <span class="badge">{{ user?.name }}</span>
          <button @click="doLogout">Keluar</button>
        </div>
      </div>

      <div class="row" style="flex-wrap: wrap;">
        <RouterLink to="/apps">Daftar App</RouterLink>
        <RouterLink to="/apps/vue-dashboard">Dashboard Shell</RouterLink>
        <RouterLink to="/apps/nuxt-app-a">Nuxt App A</RouterLink>
        <RouterLink to="/apps/vue-app-b">Vue App B</RouterLink>
        <RouterLink to="/apps/react-app-c">React App C</RouterLink>
      </div>

      <div class="grid cols-2">
        <label>
          Tema
          <select :value="currentTheme" @change="setTheme(($event.target as HTMLSelectElement).value as 'light' | 'dark')">
            <option value="light">light</option>
            <option value="dark">dark</option>
          </select>
        </label>

        <label>
          Bahasa
          <select :value="currentLocale" @change="setLocale(($event.target as HTMLSelectElement).value as 'id-ID' | 'en-US')">
            <option value="id-ID">id-ID</option>
            <option value="en-US">en-US</option>
          </select>
        </label>
      </div>
    </header>

    <RouterView />

    <NotificationCenter />
  </div>
</template>
