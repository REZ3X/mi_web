<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../../stores/auth";

type NavItem = {
  title: string;
  to: string;
  icon?: string;
  position?: "top" | "bottom";
};

const props = defineProps<{
  /**
   * navigation items — default provided for quick use
   */
  items?: NavItem[];
  /**
   * profile info shown at bottom (email/name/avatarUrl optional)
   */
  profile?: { name: string; email: string; avatarUrl?: string };
  /**
   * whether sidebar is collapsible on small screens
   */
  mobileInitiallyOpen?: boolean;
}>();

const emit = defineEmits<{
  (e: "logout"): void;
  (e: "navigate", to: string): void;
}>();

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const open = ref(!!props.mobileInitiallyOpen);

const profileData = computed(() => {
  return (
    auth?.user ??
    props.profile ?? { name: "User Name", email: "user@example.com" }
  );
});

async function onLogout() {
  try {
    await $fetch("http://localhost:8000/api/logout", {
      method: "POST",
      credentials: "include", 
    });
  } catch (e) {
    console.error("Logout error:", e);
  } finally {
    auth.clear();
    emit("logout");
    await router.push("/login");
    window.location.reload();
  }
}

const nav = computed<NavItem[]>(
  () =>
    props.items ?? [
      {
        title: "Data Inventarisasi",
        to: "/dashboard/items",
        icon: "inventory",
        position: "top",
      },
      {
        title: "Management Anggota",
        to: "/dashboard/members",
        icon: "users",
        position: "top",
      },
      {
        title: "Management Departemen",
        to: "/dashboard/departments",
        icon: "departments",
        position: "top",
      },
      {
        title: "Analytics",
        to: "/dashboard/analytics",
        icon: "charts",
        position: "top",
      },
    ],
);

const topNav = computed(() => nav.value.filter((i) => i.position !== "bottom"));
const bottomNav = computed(() =>
  nav.value.filter((i) => i.position === "bottom"),
);

function isActive(to: string) {
  return route.path === to || route.path.startsWith(to + "/");
}

function navigate(to: string) {
  emit("navigate", to);
  router.push(to);
  open.value = false; 
}
</script>

<template>
  <aside class="z-20 border-r border-[#d6d6d6]" aria-label="Main sidebar">
    <!-- mobile header / toggle -->
    <div
      class="md:hidden flex items-center justify-between px-4 py-3 bg-white/90 border-b border-gray-100"
    >
      <div class="flex items-center gap-3">
        <!-- logo -->
        <div class="flex items-center gap-3">
          <div
            class="h-9 w-9 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-sm"
          >
            <!-- simple logo mark -->
            <svg
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M3 12h18M12 3v18"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <div class="text-sm font-semibold text-slate-800">Manajemen</div>
        </div>
      </div>

      <button
        type="button"
        class="inline-flex items-center justify-center p-2 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
        :aria-expanded="open"
        aria-label="Toggle navigation"
        @click="open = !open"
      >
        <svg
          v-if="!open"
          class="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          v-else
          class="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            d="M6 18L18 6M6 6l12 12"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <!-- desktop / mobile panel -->
    <div
      :class="[
        'fixed inset-y-0 left-0 w-68 md:static md:translate-x-0 transform transition-transform duration-200 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ]"
    >
      <nav
        class="flex h-full font-sans flex-col justify-between bg-[#ffffff] backdrop-blur-sm border-r border-gray-100 shadow-lg md:shadow-none min-h-[100dvh]"
      >
        <div class="p-5">
          <!-- header (logo + title) for md+ -->
          <div class="hidden md:flex items-center gap-3 mb-6">
            <div
              class="h-10 w-10 rounded-2xl bg-[#000100] flex items-center justify-center text-white shadow-sm"
            >
              <svg
                class="h-6 w-6"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                role="img"
              >
                <defs>
                  <linearGradient id="m-gradient" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stop-color="#6EE7C4" />
                    <stop offset="65%" stop-color="#F3D27A" />
                  </linearGradient>
                </defs>

                <!-- centered lowercase "m" filled with gradient to match the example -->
                <text
                  x="50%"
                  y="75%"
                  text-anchor="middle"
                  font-family="Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial"
                  font-weight="700"
                  font-size="25"
                  fill="url(#m-gradient)"
                >
                  m
                </text>
              </svg>
            </div>
            <div class="flex flex-col items-start justify-center leading-none">
              <div class="text-lg font-semibold text-[#989999]">managemen</div>
              <div class="text-lg font-semibold text-[#333333] mt-[-10px]">
                inventaris.
              </div>
            </div>
          </div>

          <!-- top nav items -->
          <ul class="space-y-1">
            <li v-for="item in topNav" :key="item.to">
              <button
                @click="navigate(item.to)"
                :aria-current="isActive(item.to) ? 'page' : undefined"
                class="w-full text-left inline-flex items-center gap-3 w-full px-3 py-2 rounded-2xl transition-colors text-sm focus:outline-none"
                :class="
                  isActive(item.to)
                    ? 'bg-[#f2f2f2] text-[#1a1a1a] font-bold'
                    : 'text-[#323333]'
                "
              >
                <!-- icon slot (simple built-in icons) -->
                <span
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md bg-slate-50 text-slate-500"
                  aria-hidden="true"
                >
                  <template v-if="item.icon === 'inventory'">
                    <Icon
                      class="h-4 w-4"
                      :class="isActive(item.to) ? 'text-[#323333]' : ''"
                      :name="
                        isActive(item.to) ? 'ri:task-fill' : 'ri:task-line'
                      "
                    />
                  </template>
                  <template v-else-if="item.icon === 'users'">
                    <Icon
                      class="h-4 w-4"
                      :class="isActive(item.to) ? 'text-[#323333]' : ''"
                      :name="
                        isActive(item.to) ? 'ri:group-fill' : 'ri:group-line'
                      "
                    />
                  </template>
                  <template v-else-if="item.icon === 'departments'">
                    <Icon
                      class="h-4 w-4"
                      :class="isActive(item.to) ? 'text-[#323333]' : ''"
                      :name="
                        isActive(item.to)
                          ? 'ri:building-fill'
                          : 'ri:building-line'
                      "
                    />
                  </template>
                  <template v-else-if="item.icon === 'charts'">
                    <Icon
                      class="h-4 w-4"
                      :class="isActive(item.to) ? 'text-[#323333]' : ''"
                      :name="
                        isActive(item.to)
                          ? 'ri:bar-chart-fill'
                          : 'ri:bar-chart-line'
                      "
                    />
                  </template>
                  <template v-else>
                    <svg
                      class="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a7 7 0 00.6-3 7 7 0 10-7 7" />
                    </svg>
                  </template>
                </span>

                <span class="truncate">{{ item.title }}</span>

                <span
                  v-if="isActive(item.to)"
                  class="ml-auto inline-block h-2.5 w-1 rounded-full bg-[#000100] shadow-sm"
                  aria-hidden="true"
                ></span>
              </button>
            </li>
          </ul>

          <!-- bottom nav items (explicitly placed) -->
          <div v-if="bottomNav.length" class="mt-4">
            <ul class="space-y-1">
              <li v-for="item in bottomNav" :key="item.to">
                <button
                  @click="navigate(item.to)"
                  :aria-current="isActive(item.to) ? 'page' : undefined"
                  class="w-full text-left inline-flex items-center gap-3 w-full px-3 py-2 rounded-2xl transition-colors text-sm focus:outline-none"
                  :class="
                    isActive(item.to)
                      ? 'bg-[#f2f2f2] text-[#1a1a1a] font-bold'
                      : 'text-[#323333]'
                  "
                >
                  <span
                    class="inline-flex items-center justify-center h-8 w-8 rounded-md bg-slate-50 text-slate-500"
                    aria-hidden="true"
                  >
                    <template v-if="item.icon === 'grid'">
                      <svg
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                      </svg>
                    </template>
                    <template v-else-if="item.icon === 'users'">
                      <svg
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 00-3-3.87" />
                        <path d="M16 3.13a4 4 0 010 7.75" />
                      </svg>
                    </template>
                    <template v-else-if="item.icon === 'layers'">
                      <svg
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path d="M12 2l9 4-9 5-9-5 9-4z" />
                        <path d="M12 12l9 4-9 5-9-5 9-4z" />
                      </svg>
                    </template>
                    <template v-else>
                      <svg
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a7 7 0 00.6-3 7 7 0 10-7 7" />
                      </svg>
                    </template>
                  </span>

                  <span class="truncate">{{ item.title }}</span>

                  <span
                    v-if="isActive(item.to)"
                    class="ml-auto inline-block h-2.5 w-1 rounded-full bg-[#000100] shadow-sm"
                    aria-hidden="true"
                  ></span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- profile + logout at bottom -->
        <div class="border-1 m-4 rounded-2xl border-[#d6d6d6] p-4">
          <div class="flex items-center gap-3">
            <div class="min-w-0">
              <div
                class="text-sm font-semibold text-[#31748e] leading-snug truncate"
              >
                {{ profileData.name }}
              </div>
              <div class="text-xs text-[#31748e] truncate">
                {{ profileData.email }}
              </div>
            </div>
          </div>

          <div class="mt-3 mb-[-4px] flex gap-2 items-start">
            <button
              type="button"
              @click="onLogout"
              class="inline-flex items-center font-semibold gap-2 px-3 py-2 text-sm text-[#181918] border-t border-gray-300 w-full justify-start"
            >
              <Icon
                name="ri:logout-circle-r-line"
                class="h-4 w-4 font-semibold"
              />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  </aside>
</template>
