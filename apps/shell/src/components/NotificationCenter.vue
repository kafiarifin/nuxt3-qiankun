<script setup lang="ts">
import { computed } from "vue";
import { sessionState } from "../stores/session";

const notifications = computed(() => sessionState.context.notification);
</script>

<template>
  <section class="card">
    <h3>Notifikasi Shell</h3>
    <div v-if="notifications.length === 0">Belum ada notifikasi</div>
    <div v-for="item in notifications" :key="item.id" class="notification">
      <strong>[{{ item.type.toUpperCase() }}]</strong> {{ item.message }}
    </div>
  </section>
</template>
