<script setup lang="ts">
import { ref, computed, onMounted } from "vue";

definePageMeta({
  layout: "dashboard",
});

type StatusCount = {
  barangBaik: number;
  barangRusak: number;
  dilelang: number;
  tidakDipakai: number;
};

const loading = ref(true);
const statusData = ref<StatusCount>({
  barangBaik: 25,
  barangRusak: 20,
  dilelang: 10,
  tidakDipakai: 10,
});

async function fetchAnalytics() {
  loading.value = true;
  try {
    const res = await $fetch<StatusCount>("http://localhost:8000/api/analytics/status", {
      credentials: "include",
    }).catch(() => ({
      barangBaik: 0,
      barangRusak: 0,
      dilelang: 0,
      tidakDipakai: 0,
    }));
    statusData.value = res;
  } finally {
    loading.value = false;
  }
}

onMounted(fetchAnalytics);

const chartData = computed(() => {
  const total =
    statusData.value.barangBaik +
    statusData.value.barangRusak +
    statusData.value.dilelang +
    statusData.value.tidakDipakai;

  return [
    {
      label: "Barang Baik",
      value: statusData.value.barangBaik,
      percentage: total > 0 ? (statusData.value.barangBaik / total) * 100 : 0,
    },
    {
      label: "Barang Rusak",
      value: statusData.value.barangRusak,
      percentage: total > 0 ? (statusData.value.barangRusak / total) * 100 : 0,
    },
    {
      label: "Dilelang",
      value: statusData.value.dilelang,
      percentage: total > 0 ? (statusData.value.dilelang / total) * 100 : 0,
    },
    {
      label: "Tidak Dipakai",
      value: statusData.value.tidakDipakai,
      percentage: total > 0 ? (statusData.value.tidakDipakai / total) * 100 : 0,
    },
  ];
});

const maxValue = computed(() => {
  return Math.max(...chartData.value.map((d) => d.value));
});
</script>

<template>
  <div
    class="max-w-7xl bg-white mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full h-screen"
  >
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-xl font-semibold text-gray-900">Analytics</h1>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"
      ></div>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Status Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <!-- Barang Baik Card -->
        <div class="bg-[#f6f7fb] rounded-xl p-6 relative">
          <div class="flex items-start justify-between mb-4">
            <div
              class="w-12 h-12 bg-[#dbf3f7] rounded-xl flex items-center justify-center"
            >
              <Icon name="ri:draft-line" class="text-[#437f80] text-xl" />
            </div>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <Icon
                name="ri:information-fill"
                class="text-2xl text-[#4b4a48]"
              />
            </button>
          </div>
          <p class="text-sm text-gray-600 mb-2">Barang Baik</p>
          <p class="text-4xl font-bold text-gray-900">
            {{ statusData.barangBaik }}
          </p>
        </div>

        <!-- Barang Rusak Card -->
        <div class="bg-[#f6f7fb] rounded-xl p-6 relative">
          <div class="flex items-start justify-between mb-4">
            <div
              class="w-12 h-12 bg-[#f6e6e9] rounded-xl flex items-center justify-center"
            >
              <Icon name="ri:alert-line" class="text-[#ef4444] text-xl" />
            </div>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <Icon
                name="ri:information-fill"
                class="text-2xl text-[#4b4a48]"
              />
            </button>
          </div>
          <p class="text-sm text-gray-600 mb-2">Barang Rusak</p>
          <p class="text-4xl font-bold text-gray-900">
            {{ statusData.barangRusak }}
          </p>
        </div>

        <!-- Dilelang Card -->
        <div class="bg-[#f6f7fb] rounded-xl p-6 relative">
          <div class="flex items-start justify-between mb-4">
            <div
              class="w-12 h-12 bg-[#f4ecdf] rounded-xl flex items-center justify-center"
            >
              <Icon
                name="ri:price-tag-3-line"
                class="text-xl transform -rotate-90 inline-block"
              />
            </div>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <Icon
                name="ri:information-fill"
                class="text-2xl text-[#4b4a48]"
              />
            </button>
          </div>
          <p class="text-sm text-gray-600 mb-2">Dilelang</p>
          <p class="text-4xl font-bold text-gray-900">
            {{ statusData.dilelang }}
          </p>
        </div>

        <!-- Tidak Dipakai Card -->
        <div class="bg-[#f6f7fb] rounded-xl p-6 relative">
          <div class="flex items-start justify-between mb-4">
            <div
              class="w-12 h-12 bg-[#dbe7f7] rounded-xl flex items-center justify-center"
            >
              <Icon name="ri:close-circle-line" class="text-xl" />
            </div>
            <button
              class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <Icon
                name="ri:information-fill"
                class="text-2xl text-[#4b4a48]"
              />
            </button>
          </div>
          <p class="text-sm text-gray-600 mb-2">Tidak Dipakai</p>
          <p class="text-4xl font-bold text-gray-900">
            {{ statusData.tidakDipakai }}
          </p>
        </div>
      </div>

      <!-- Chart Section -->
      <div class="bg-white rounded-xl p-6">
        <!-- Chart Container -->
        <div class="relative">
          <!-- Y-axis labels -->
          <div
            class="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-xs text-gray-500 pr-2"
          >
            <span>100</span>
            <span>80</span>
            <span>60</span>
            <span>40</span>
            <span>20</span>
            <span>0</span>
          </div>

          <!-- Chart area -->
          <div class="ml-10">
            <!-- Grid lines -->
            <div
              class="relative h-56 rounded-t-xl border border-dashed border-gray-200"
            >
              <!-- Horizontal grid lines -->
              <div
                v-for="i in 5"
                :key="i"
                :class="[
                  'absolute left-0 right-0',
                  i === 5
                    ? 'border-t-4 border-solid border-[#555392]'
                    : 'border-t border-dashed border-gray-200',
                ]"
                :style="
                  i === 5 ? { bottom: '0' } : { top: `${(i * 100) / 5}%` }
                "
              />

              <!-- Bars -->
              <div
                class="absolute inset-0 flex items-end justify-around px-4 pb-0"
              >
                <div
                  v-for="(item, idx) in chartData"
                  :key="idx"
                  class="flex flex-col items-center flex-1 mx-2"
                >
                  <!-- Bar -->
                  <div
                    class="w-full max-w-[80px] bg-gradient-to-t from-[#7c3aed] to-[#a78bfa] rounded-t-md transition-all duration-500 hover:opacity-80 cursor-pointer relative group"
                    :style="{
                      height: `${(item.value / maxValue) * 100}%`,
                      minHeight: '6px',
                    }"
                  >
                    <!-- Tooltip on hover -->
                    <div
                      class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                    >
                      {{ item.value }} items
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- X-axis labels -->
            <div class="flex items-center justify-around px-4 mt-3">
              <div
                v-for="(item, idx) in chartData"
                :key="idx"
                class="flex-1 mx-2 text-center"
              >
                <p class="text-sm font-semibold text-gray-600">{{ item.label }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
* {
  transition-property:
    background-color, border-color, color, fill, stroke, opacity;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
</style>
