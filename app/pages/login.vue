<script setup lang="ts">
import { ref, onMounted } from "vue";
import LoginForm from "~/components/login/LoginForm.vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";

const auth = useAuthStore();
const router = useRouter();
const serverError = ref("");

onMounted(async () => {
  try {
    const user = await $fetch("http://localhost:8000/api/me", {
      credentials: "include",
    });
    auth.setUser(user);
    router.push("/dashboard/items");
  } catch (e) {
  }
});

type LoginPayload = { username: string; password: string; remember?: boolean };

async function onSubmit(payload: LoginPayload) {
  serverError.value = "";
  try {
    const res = await $fetch("http://localhost:8000/api/login", {
      method: "POST",
      body: {
        login: payload.username,
        password: payload.password,
      },
      credentials: "include",
    });

    auth.setUser(res.user);
    await router.push("/dashboard/items");
  } catch (err: any) {
    serverError.value =
      err?.data?.message ?? err?.message ?? "Invalid credentials";
  }
}

definePageMeta({
  layout: "auth",
  middleware: [],
});
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100">
    <div class="w-full max-w-md">
      <LoginForm @submit="onSubmit" />
      <p
        v-if="serverError"
        class="mt-4 text-center text-sm text-red-600"
        role="alert"
      >
        {{ serverError }}
      </p>
    </div>
  </div>
</template>
