<script setup>
import { useAuthStore } from "../../stores/auth";
import { ref, onMounted } from "vue";
import Sidebar from "~/components/layout/Sidebar.vue";

const auth = useAuthStore();
const router = useRouter();
const isCheckingAuth = ref(true);

console.log('🏗️ Dashboard layout loaded');

onMounted(async () => {
  console.log('🔍 Dashboard mounted, checking auth...');
  
  try {
    const user = await $fetch("http://localhost:8000/api/me", {
      credentials: "include",
    });
    
    console.log('✅ User authenticated:', user);
    auth.setUser(user);
    
  } catch (error) {
    console.error('❌ Auth check failed:', error);
    auth.clear();
    router.push('/login');
  } finally {
    isCheckingAuth.value = false;
  }
});
</script>

<template>
  <div class="w-full min-h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors">
    <!-- Show loading spinner while checking auth -->
    <div v-if="isCheckingAuth" class="w-full h-screen flex items-center justify-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white"></div>
    </div>
    
    <!-- Show dashboard content after auth check -->
    <template v-else>
      <!-- Sidebar - Fixed -->
      <Sidebar />
      
      <!-- Main Content Area - Scrollable -->
      <main class="flex-1 h-screen overflow-y-auto overflow-x-hidden">
        <NuxtPage />
      </main>
    </template>
  </div>
</template>