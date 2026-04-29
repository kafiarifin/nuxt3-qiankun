<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { login } from "../../stores/session";

const router = useRouter();
const form = reactive({
  email: "demo@example.com",
  password: "password123"
});
const error = ref("");
const loading = ref(false);

const submit = async () => {
  try {
    loading.value = true;
    error.value = "";
    await login(form.email, form.password);
    router.push("/apps");
  } catch (err) {
    error.value = (err as Error).message;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page-wrap card grid" style="max-width: 460px;">
    <h2>Masuk</h2>
    <p>Pakai demo@example.com / password123</p>
    <label>
      Email
      <input v-model="form.email" type="email" />
    </label>
    <label>
      Kata Sandi
      <input v-model="form.password" type="password" />
    </label>
    <button :disabled="loading" @click="submit">{{ loading ? 'Lagi masuk...' : 'Masuk' }}</button>
    <p v-if="error" style="color:#b91c1c;">{{ error }}</p>
    <RouterLink to="/auth/register">Belum punya akun? Daftar dulu</RouterLink>
  </div>
</template>
