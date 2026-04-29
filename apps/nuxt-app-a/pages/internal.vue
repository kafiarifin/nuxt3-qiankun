<template>
  <div class="wrap">
    <section class="card">
      <h4>Route Internal Nuxt App A</h4>
      <p>Halaman ini bukti route internal micro-app tetap terisolasi.</p>
      <div class="row">
        <NuxtLink to="/">Balik ke root app</NuxtLink>
        <a href="/apps">Balik ke daftar app</a>
      </div>
    </section>
  </div>
</template>
