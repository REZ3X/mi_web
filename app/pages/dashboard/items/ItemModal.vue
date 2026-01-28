<script setup lang="ts">
import { ref, watch, onMounted, computed } from "vue";

const props = defineProps<{
  modelValue: boolean;
  item: {
    id?: number;
    inv_id?: number;
    name?: string;
    serial_number?: string;
    specification?: string;
    status?: string;
    department_id?: number | null;
    member_id?: number | null;
  } | null;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void;
  (e: "saved", item: any): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const invId = ref<number | null>(null);
const name = ref("");
const serial = ref("");
const spec = ref("");
const status = ref("baik");
const departmentId = ref<number | null>(null);
const memberId = ref<number | null>(null);

const departments = ref<Array<{ id: number; name: string }>>([]);
const members = ref<Array<{ id: number; name: string; department_id?: number }>>([]);

const saving = ref(false);
const error = ref("");

watch(
  () => props.item,
  (v) => {
    invId.value = v?.inv_id ?? null;
    name.value = v?.name ?? "";
    serial.value = v?.serial_number ?? "";
    spec.value = v?.specification ?? "";
    status.value = v?.status ?? "baik";
    departmentId.value = v?.department_id ?? null;
    memberId.value = v?.member_id ?? null;
    error.value = "";
  },
  { immediate: true }
);

const statuses = ["baik", "rusak", "dilelang", "tidak dipakai"];

onMounted(async () => {
  await fetchDepartments();
  await fetchMembers();
});

async function fetchDepartments() {
  try {
    const res = await $fetch<{ id: number; name: string }[]>("http://localhost:8000/api/departments", {
      credentials: "include",
    });
    departments.value = Array.isArray(res) ? res : [];
  } catch {
    departments.value = [];
  }
}

async function fetchMembers() {
  try {
    const res = await $fetch<{ id: number; name: string; department?: any }[]>("http://localhost:8000/api/members", {
      credentials: "include",
    });
    members.value = Array.isArray(res) ? res.map(m => ({ ...m, department_id: m.department?.id })) : [];
  } catch {
    members.value = [];
  }
}

const filteredMembers = computed(() => {
  if (!departmentId.value) return members.value;
  return members.value.filter((m) => m.department_id === departmentId.value);
});

async function close() {
  if (saving.value) return;
  visible.value = false;
}

async function save() {
  error.value = "";
  if (!invId.value || !name.value.trim() || !serial.value.trim() || !departmentId.value) {
    error.value = "Please fill required fields.";
    return;
  }

  saving.value = true;
  try {
    const payload = {
      inv_id: invId.value,
      name: name.value.trim(),
      serial_number: serial.value.trim(),
      specification: spec.value.trim(),
      status: status.value,
      department_id: departmentId.value,
      member_id: memberId.value ?? null,
    };

    let res;
    if (props.item && props.item.id) {
      res = await $fetch(`http://localhost:8000/api/items/${props.item.id}`, {
        method: "PUT",
        body: payload,
        credentials: "include",
      });
    } else {
      res = await $fetch("http://localhost:8000/api/items", {
        method: "POST",
        body: payload,
        credentials: "include",
      });
    }

    emit("saved", res);
    visible.value = false;
  } catch (e: any) {
    error.value = e?.data?.message ?? e?.message ?? "Failed to save item";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/40" @click="close"></div>
    
    <!-- Made modal scrollable with max-height -->
    <div class="bg-white rounded-lg shadow-lg z-10 w-full max-w-lg max-h-[90vh] flex flex-col">
      <!-- Header - Fixed -->
      <div class="px-6 pt-6 pb-4 border-b">
        <h3 class="text-lg font-semibold">
          {{ props.item && props.item.id ? "Edit Item" : "Tambah Item" }}
        </h3>
      </div>

      <!-- Content - Scrollable -->
      <div class="px-6 py-4 overflow-y-auto flex-1">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">INV ID *</label>
            <input 
              v-model.number="invId" 
              type="number" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving" 
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nama Barang *</label>
            <input 
              v-model="name" 
              type="text" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving" 
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Serial Number *</label>
            <input 
              v-model="serial" 
              type="text" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving" 
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Spesifikasi</label>
            <textarea 
              v-model="spec" 
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select 
              v-model="status" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving"
            >
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Department *</label>
            <select 
              v-model.number="departmentId" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving"
            >
              <option :value="null" disabled>Pilih department</option>
              <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Member (optional)</label>
            <select 
              v-model.number="memberId" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900" 
              :disabled="saving"
            >
              <option :value="null">-</option>
              <option v-for="m in filteredMembers" :key="m.id" :value="m.id">{{ m.name }}</option>
            </select>
          </div>

          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        </div>
      </div>

      <!-- Footer - Fixed -->
      <div class="px-6 py-4 border-t bg-gray-50 flex justify-end gap-2">
        <button 
          @click="close" 
          type="button" 
          class="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors" 
          :disabled="saving"
        >
          Batal
        </button>
        <button 
          @click="save" 
          type="button" 
          class="px-4 py-2 rounded-md bg-gray-900 text-[#70cfb7] font-medium hover:bg-gray-800 transition-colors" 
          :disabled="saving"
        >
          <span v-if="!saving">Simpan</span>
          <span v-else>Menunggu...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>