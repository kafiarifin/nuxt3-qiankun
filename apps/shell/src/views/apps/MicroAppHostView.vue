<script setup lang="ts">
import { onMounted, ref } from "vue";

const containerReady = ref(false);

onMounted(() => {
  containerReady.value = Boolean(document.querySelector("#micro-container"));
  console.info("[qiankun:host-view]", {
    route: window.location.pathname,
    hasContainer: containerReady.value
  });
});
</script>

<template>
  <section class="card grid">
    <h3>Area Micro-app</h3>
    <p>Qiankun bakal mount micro-app yang dipilih di container bawah.</p>
    <p>Status container: {{ containerReady ? "siap" : "belum siap" }}</p>
    <div id="micro-container" class="micro-container"></div>
  </section>
</template>
