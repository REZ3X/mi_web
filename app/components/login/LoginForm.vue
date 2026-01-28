<script setup lang="ts">
import { ref, computed } from "vue";

const username = ref("");
const password = ref("");
const remember = ref(false);
const loading = ref(false);
const error = ref("");

const showPassword = ref(false);

const emit = defineEmits<{
  (
    e: "submit",
    payload: { username: string; password: string; remember: boolean },
  ): void;
}>();

const valid = computed(
  () => username.value.trim() !== "" && password.value !== "",
);

async function handleLogin() {
  error.value = "";
  if (!valid.value) {
    error.value = "Please fill in both fields.";
    return;
  }
  loading.value = true;
  try {
    await new Promise((r) => setTimeout(r, 600)); 
    emit("submit", {
      username: username.value.trim(),
      password: password.value,
      remember: remember.value,
    });
  } catch (err) {
    error.value = "Login failed. Try again.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <form
      @submit.prevent="handleLogin"
      class="w-full max-w-md bg-white/95 backdrop-blur-sm border border-gray-100 rounded-xl shadow-lg p-6 sm:p-8 space-y-6"
      aria-labelledby="login-heading"
      novalidate
    >
      <div class="flex items-center flex-col justify-between">
        <h2
          id="login-heading"
          class="text-lg sm:text-2xl font-semibold text-slate-800"
        >
          Login
        </h2>
      </div>

      <div class="space-y-2">
        <label for="username" class="text-sm font-medium text-slate-600"
          >Username atau Email</label
        >
        <input
          id="username"
          type="text"
          v-model="username"
          autocomplete="username"
          class="w-full rounded-md border text-black border-gray-200 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#70cfb7] focus:border-transparent transition"
          :aria-invalid="!!error && username === ''"
          :disabled="loading"
        />
      </div>

      <div class="space-y-2">
        <div class="flex items-baseline justify-between">
          <label for="password" class="text-sm font-medium text-slate-600"
            >Password</label
          >
        </div>

        <div class="relative">
          <input
            id="password"
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            autocomplete="current-password"
            class="w-full rounded-md text-black border border-gray-200 bg-white px-3 py-2 pr-10 text-sm placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#70cfb7] focus:border-transparent transition"
            :aria-invalid="!!error && password === ''"
            :disabled="loading"
          />
          <button
            type="button"
            class="absolute inset-y-0 right-2 inline-flex items-center gap-2 rounded px-2 text-slate-500 hover:text-slate-700 focus:outline-none"
            @click="showPassword = !showPassword"
            :aria-pressed="showPassword"
            :title="showPassword ? 'Hide password' : 'Show password'"
            tabindex="-1"
          >
            <Icon
              v-if="!showPassword"
              name="ri:eye-line"
            />
            <Icon
              v-else
              name="ri:eye-off-line"
            />
          </button>
        </div>
      </div>

      <div class="flex items-center justify-between gap-4">
        <label class="inline-flex items-center text-sm select-none">
          <input
            type="checkbox"
            v-model="remember"
            class="h-4 w-4 rounded border-gray-200 text-sky-600 focus:ring-sky-500"
            :disabled="loading"
          />
          <span class="ml-2 text-sm text-slate-600">Remember me</span>
        </label>
      </div>

      <div>
        <button
          type="submit"
          :disabled="!valid || loading"
          class="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#000000] text-[#70cfb7] py-2 px-4 text-sm font-semibold shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          <span>{{ loading ? "Logging in…" : "Login" }}</span>
        </button>
      </div>

      <p
        v-if="error"
        class="text-sm text-red-600"
        role="alert"
        aria-live="assertive"
      >
        {{ error }}
      </p>
    </form>
  </div>
</template>

<style scoped>
/* subtle glass effect on supported browsers */
form {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.85),
    rgba(255, 255, 255, 0.8)
  );
  backdrop-filter: blur(6px);
}
</style>
