<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useRouter } from "vue-router";
import DepartmentModal from "./DepartmentModal.vue";

definePageMeta({ layout: "dashboard" });

type Dept = { id: string; name: string };

const router = useRouter();

const departments = ref<Dept[]>([]);
const loading = ref(true);
const query = ref("");
const page = ref(1);
const perPage = ref(5);

const showModal = ref(false);
const editingDepartment = ref<Dept | null>(null);

const openMenuId = ref<string | null>(null);

function toggleMenu(id: string, ev?: Event) {
  ev?.stopPropagation();
  openMenuId.value = openMenuId.value === id ? null : id;
}

function closeMenu() {
  openMenuId.value = null;
}

onMounted(() => {
  fetchDepartments();
  document.addEventListener("click", closeMenu);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", closeMenu);
});

async function fetchDepartments() {
  loading.value = true;
  try {
    const res = await $fetch<Dept[]>(`http://localhost:8000/api/departments`, {
      credentials: "include",
    }).catch(() => []);
    departments.value = Array.isArray(res) ? res : [];
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  editingDepartment.value = null;
  showModal.value = true;
}

function openEditModal(d: Dept) {
  editingDepartment.value = { ...d };
  showModal.value = true;
}

async function deleteDepartment(id: string) {
  if (!confirm("Delete this department?")) return;
  try {
    await $fetch(`http://localhost:8000/api/departments/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    departments.value = departments.value.filter((d) => d.id !== id);
    closeMenu();
    const maxPage = Math.max(
      1,
      Math.ceil(filtered.value.length / perPage.value),
    );
    if (page.value > maxPage) page.value = maxPage;
  } catch (err) {
    await fetchDepartments();
  }
}

function onSaved(dept: Dept) {
  const idx = departments.value.findIndex((x) => x.id === dept.id);
  if (idx >= 0) {
    departments.value.splice(idx, 1, dept);
  } else {
    departments.value.unshift(dept);
  }
  const maxPage = Math.max(1, Math.ceil(filtered.value.length / perPage.value));
  if (page.value > maxPage) page.value = maxPage;
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return departments.value;
  return departments.value.filter((d) => d.name.toLowerCase().includes(q));
});

const total = computed(() => filtered.value.length);
const pages = computed(() =>
  Math.max(1, Math.ceil(total.value / perPage.value)),
);
const paginated = computed(() => {
  const start = (page.value - 1) * perPage.value;
  return filtered.value.slice(start, start + perPage.value);
});

function changePage(n: number) {
  page.value = Math.min(Math.max(1, n), pages.value);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToCreate() {
  openCreateModal();
}

watch([query, perPage], () => {
  page.value = 1;
});

watch(filtered, (val) => {
  const maxPage = Math.max(1, Math.ceil(val.length / perPage.value));
  if (page.value > maxPage) page.value = maxPage;
});
</script>

<template>
  <div
    class="max-w-7xl bg-white mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full h-screen"
  >
    <!-- Header Section -->
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-xl font-semibold text-gray-900">Management Departemen</h1>

      <div class="flex items-center gap-3">
        <!-- Search Input -->
        <div
          class="flex items-center w-64 bg-[#eff3f4] rounded-lg overflow-hidden"
        >
          <div
            class="pl-3 pr-2 flex items-center text-gray-400 pointer-events-none"
          >
            <Icon name="ri:search-line" class="text-[#064862]" />
          </div>

          <input
            v-model="query"
            type="search"
            placeholder="Search Departemen"
            class="flex-1 py-2.5 pr-3 text-sm placeholder-[#064862] bg-transparent focus:outline-none text-[#064862]"
            aria-label="Search departments"
          />

          <button
            type="button"
            class="flex items-center justify-center w-10 h-10 text-gray-600 hover:bg-gray-50 focus:outline-none"
            aria-label="Filter"
          >
            <Icon name="ri:filter-3-line" class="text-[#064862]" />
          </button>
        </div>

        <!-- Add Button -->
        <button
          type="button"
          @click="openCreateModal"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-[#70cfb7] text-sm font-medium rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors"
        >
          <Icon name="ri:add-line" class="w-5 h-5" />
          Tambah Departemen
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              scope="col"
              class="px-6 py-4 text-left text-sm font-medium text-gray-700 w-20"
            >
              No
            </th>
            <th
              scope="col"
              class="px-6 py-4 text-left text-sm font-medium text-gray-700"
            >
              Nama Departemen
            </th>
            <th
              scope="col"
              class="px-6 py-4 text-right text-sm font-medium text-gray-700 w-28"
            >
              Action
            </th>
          </tr>
        </thead>

        <tbody class="bg-white divide-y divide-gray-200">
          <!-- Loading State -->
          <tr v-if="loading">
            <td colspan="3" class="px-6 py-12">
              <div class="flex items-center justify-center">
                <div
                  class="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"
                ></div>
              </div>
            </td>
          </tr>

          <!-- Data Rows -->
          <tr
            v-for="(d, idx) in paginated"
            :key="d.id"
            class="hover:bg-gray-50 transition-colors"
          >
            <td class="px-6 py-5 whitespace-nowrap text-sm text-gray-900">
              {{ (page - 1) * perPage + idx + 1 }}.
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-sm text-gray-900">
              {{ d.name }}
            </td>
            <td class="px-6 py-5 whitespace-nowrap text-right text-sm">
              <div class="inline-flex items-center justify-end relative">
                <button
                  @click.stop="toggleMenu(d.id)"
                  class="inline-flex items-center justify-center w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-900 transition-colors"
                  aria-label="More options"
                >
                  <svg
                    class="h-5 w-5 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="6" r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="12" cy="18" r="1.5" />
                  </svg>
                </button>

                <!-- Dropdown menu with vertical/column layout -->
                <div
                  v-if="openMenuId === d.id"
                  @click.stop
                  role="menu"
                  aria-orientation="vertical"
                  class="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-200 rounded-md shadow-lg z-20 text-sm py-1 flex flex-col"
                >
                  <button
                    @click="
                      openEditModal(d);
                      closeMenu();
                    "
                    class="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    @click="
                      deleteDepartment(d.id);
                      closeMenu();
                    "
                    class="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-if="!loading && total === 0">
            <td colspan="3" class="px-6 py-12 text-center">
              <div class="flex flex-col items-center justify-center">
                <svg
                  class="h-12 w-12 text-gray-400 mb-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
                <p class="text-sm text-gray-500">No departments found.</p>
                <button
                  @click="goToCreate"
                  class="mt-3 text-sm text-gray-900 underline hover:text-gray-700"
                >
                  Add one
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination Footer -->
      <div class="bg-white px-6 py-4 border-t border-gray-200">
        <div class="flex items-center justify-between">
          <!-- Items per page -->
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-700">Showing</span>
            <select
              v-model.number="perPage"
              class="px-3 py-1.5 border border-gray-300 font-bold rounded-lg text-sm text-black bg-white focus:outline-none"
            >
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="15">15</option>
              <option :value="25">25</option>
            </select>
            <span class="text-sm text-gray-700">items per page</span>
          </div>

          <!-- Pagination Controls -->
          <div class="flex items-center gap-2">
            <button
              :disabled="page <= 1"
              @click="changePage(page - 1)"
              class="px-3 py-1.5 text-sm text-gray-700 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            <div class="flex items-center gap-1">
              <button
                v-for="p in pages"
                :key="p"
                @click="changePage(p)"
                :class="[
                  'w-9 h-9 rounded-lg text-sm font-medium transition-all',
                  page === p
                    ? 'font-bold border border-gray-900 text-black'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300',
                ]"
              >
                {{ p }}
              </button>
            </div>

            <button
              :disabled="page >= pages"
              @click="changePage(page + 1)"
              class="px-3 py-1.5 text-sm text-gray-700 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <DepartmentModal
      :department="editingDepartment"
      v-model="showModal"
      @saved="onSaved"
    />
  </div>
</template>

<style scoped>
input[type="search"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
}

* {
  transition-property: background-color, border-color, color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
</style>
