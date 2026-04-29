<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { register } from "../../stores/session";

const router = useRouter();
const form = reactive({
  name: "",
  email: "",
  password: ""
});
const error = ref("");
const loading = ref(false);

const submit = async () => {
  try {
    loading.value = true;
    error.value = "";
    await register(form.name, form.email, form.password);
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
    <h2>Daftar</h2>
    <label>
      Nama
      <input v-model="form.name" type="text" />
    </label>
    <label>
      Email
      <input v-model="form.email" type="email" />
    </label>
    <label>
      Kata Sandi
      <input v-model="form.password" type="password" />
    </label>
    <button :disabled="loading" @click="submit">{{ loading ? 'Lagi daftar...' : 'Daftar' }}</button>
    <p v-if="error" style="color:#b91c1c;">{{ error }}</p>
    <RouterLink to="/auth/login">Sudah punya akun? Masuk aja</RouterLink>
  </div>
</template>
