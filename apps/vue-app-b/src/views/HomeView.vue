<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { bridgeState, getBridge } from "../bridge/adapter";

interface ModuleData {
  source: string;
  list: Array<{ id: string; name: string; status: string }>;
}

const moduleData = ref<ModuleData | null>(null);
const error = ref("");

const hasManageUsers = computed(() => bridgeState.context.rolePermissions.includes("manage:users"));
const featureEnabled = computed(() => bridgeState.context.featureFlags.vueFeature === true);

onMounted(async () => {
  const bridge = getBridge();
  if (!bridge) {
    return;
  }

  try {
    moduleData.value = await bridge.request<ModuleData>("/modules/vue");
  } catch (err) {
    const message = (err as Error).message;
    error.value = message;
    if (message.toLowerCase().includes("invalid refresh token") || message.toLowerCase().includes("missing access token")) {
      bridge.emitEvent({ type: "SESSION_EXPIRED" });
    }
  }
});

const notifyShell = () => {
  getBridge()?.emitEvent({
    type: "NOTIFY",
    payload: {
      type: "info",
      message: "Halo dari Vue App B"
    }
  });
};

const goNuxt = () => {
  getBridge()?.emitEvent({
    type: "NAVIGATE_REQUEST",
    payload: { to: "/apps/nuxt-app-a" }
  });
};

const backToAppList = () => {
  getBridge()?.emitEvent({
    type: "NAVIGATE_REQUEST",
    payload: { to: "/apps" }
  });
};
</script>

<template>
  <div class="wrap" :data-theme="bridgeState.context.theme" :data-locale="bridgeState.context.locale">
    <section class="card">
      <h3>Vue App B (Micro-app)</h3>
      <p>Pengguna: {{ bridgeState.context.userProfile?.name }} | Org: {{ bridgeState.context.activeOrg?.name }}</p>
      <p>Tema: {{ bridgeState.context.theme }} | Bahasa: {{ bridgeState.context.locale }}</p>
      <RouterLink to="/detail">Buka route internal detail</RouterLink>
    </section>

    <section class="card">
      <h4>Panel Konteks Sesi</h4>
      <pre>{{ bridgeState.context }}</pre>
    </section>

    <section class="card" v-if="featureEnabled">
      <h4>Modul Fitur Vue (Feature Flag ON)</h4>
      <p v-if="error" style="color:#b91c1c;">{{ error }}</p>
      <pre v-else>{{ moduleData }}</pre>
    </section>

    <section class="card" v-else>
      <h4>Fitur Vue lagi dimatiin dari featureFlags.vueFeature</h4>
    </section>

    <section class="card">
      <h4>Gate Izin Akses</h4>
      <p v-if="hasManageUsers">Kamu boleh kelola user (`manage:users`).</p>
      <p v-else>Kamu cuma punya izin baca.</p>
      <div class="row">
        <button @click="notifyShell">Kirim Notifikasi</button>
        <button @click="goNuxt">Pindah ke Nuxt</button>
        <button @click="backToAppList">Balik ke Daftar App</button>
      </div>
    </section>
  </div>
</template>
