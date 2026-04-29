<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getBridge, useBridgeContext } from "~/bridge/adapter";

interface NuxtModuleData {
  source: string;
  cards: Array<{ id: string; title: string; value: number }>;
}

const context = useBridgeContext();
const moduleData = ref<NuxtModuleData | null>(null);
const error = ref("");

const hasManageUsers = computed(() => context.value.rolePermissions.includes("manage:users"));
const featureEnabled = computed(() => context.value.featureFlags.nuxtFeature === true);

onMounted(async () => {
  const bridge = getBridge();
  if (!bridge) {
    return;
  }

  try {
    moduleData.value = await bridge.request<NuxtModuleData>("/modules/nuxt");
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
      message: "Halo dari Nuxt App A"
    }
  });
};

const goReact = () => {
  getBridge()?.emitEvent({
    type: "NAVIGATE_REQUEST",
    payload: { to: "/apps/react-app-c" }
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
  <div class="wrap" :data-theme="context.theme" :data-locale="context.locale">
    <section class="card">
      <h3>Nuxt App A (Micro-app)</h3>
      <p>Pengguna: {{ context.userProfile?.name }} | Org: {{ context.activeOrg?.name }}</p>
      <p>Tema: {{ context.theme }} | Bahasa: {{ context.locale }}</p>
      <NuxtLink to="/internal">Buka route internal</NuxtLink>
    </section>

    <section class="card">
      <h4>Panel Konteks Sesi</h4>
      <pre>{{ context }}</pre>
    </section>

    <section v-if="featureEnabled" class="card">
      <h4>Modul Fitur Nuxt (Feature Flag ON)</h4>
      <p v-if="error" style="color:#b91c1c;">{{ error }}</p>
      <pre v-else>{{ moduleData }}</pre>
    </section>

    <section v-else class="card">
      <h4>Fitur Nuxt lagi dimatiin dari featureFlags.nuxtFeature</h4>
    </section>

    <section class="card">
      <h4>Gate Izin Akses</h4>
      <p v-if="hasManageUsers">Kamu boleh kelola user (`manage:users`).</p>
      <p v-else>Kamu cuma punya izin baca.</p>
      <div class="row">
        <button @click="notifyShell">Kirim Notifikasi</button>
        <button @click="goReact">Pindah ke React</button>
        <button @click="backToAppList">Balik ke Daftar App</button>
      </div>
    </section>
  </div>
</template>
