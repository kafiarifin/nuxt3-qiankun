<script setup lang="ts">
import { computed } from "vue";
import { sessionState } from "../../stores/session";

const context = computed(() => sessionState.context);
</script>

<template>
  <section class="card grid">
    <h3>Dashboard Shell (/apps/vue-dashboard/*)</h3>
    <p>Route ini milik shell, bukan micro-app.</p>

    <div class="grid cols-2">
      <div class="card">
        <strong>Pengguna</strong>
        <pre>{{ context.userProfile }}</pre>
      </div>
      <div class="card">
        <strong>Izin Akses</strong>
        <pre>{{ context.rolePermissions }}</pre>
      </div>
    </div>
  </section>
</template>
