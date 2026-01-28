<script setup lang="ts">
import { ref, watch, onMounted } from "vue";

const props = defineProps<{
  modelValue: boolean;
  member: { id?: string; name?: string; position?: string; department_id?: number | null } | null;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", val: boolean): void;
  (e: "saved", member: any): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const name = ref("");
const position = ref("");
const departmentId = ref<number | null>(null);
const departments = ref<Array<{ id: number; name: string }>>([]);
const saving = ref(false);
const error = ref("");

watch(
  () => props.member,
  (v) => {
    name.value = v?.name ?? "";
    position.value = v?.position ?? "";
    departmentId.value = v?.department_id ?? null;
    error.value = "";
  },
  { immediate: true }
);

onMounted(fetchDepartments);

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

async function close() {
  if (saving.value) return;
  visible.value = false;
}

async function save() {
  error.value = "";
  if (!name.value.trim()) {
    error.value = "Nama required";
    return;
  }
  if (!position.value.trim()) {
    error.value = "Jabatan required";
    return;
  }
  if (!departmentId.value) {
    error.value = "Pilih department";
    return;
  }

  saving.value = true;
  try {
    let res;
    const payload = {
      name: name.value.trim(),
      position: position.value.trim(),
      department_id: departmentId.value,
    };

    if (props.member && props.member.id) {
      res = await $fetch(`http://localhost:8000/api/members/${props.member.id}`, {
        method: "PUT",
        body: payload,
        credentials: "include",
      });
    } else {
      res = await $fetch("http://localhost:8000/api/members", {
        method: "POST",
        body: payload,
        credentials: "include",
      });
    }

    emit("saved", res);
    visible.value = false;
  } catch (e: any) {
    error.value = e?.data?.message ?? e?.message ?? "Gagal menyimpan";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <div class="bg-white rounded-lg shadow-lg z-10 w-full max-w-md p-6">
      <h3 class="text-lg font-semibold mb-3">
        {{ props.member && props.member.id ? "Edit Member" : "Tambah Member" }}
      </h3>

      <div class="space-y-3">
        <label class="block text-sm text-gray-700">Nama</label>
        <input v-model="name" type="text" class="w-full px-3 py-2 border rounded-md" :disabled="saving" />

        <label class="block text-sm text-gray-700">Jabatan</label>
        <input v-model="position" type="text" class="w-full px-3 py-2 border rounded-md" :disabled="saving" />

        <label class="block text-sm text-gray-700">Department</label>
        <select v-model="departmentId" class="w-full px-3 py-2 border rounded-md" :disabled="saving">
          <option value="" disabled>Pilih department</option>
          <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button @click="close" type="button" class="px-4 py-2 rounded-md border bg-white text-gray-700" :disabled="saving">Batal</button>
        <button @click="save" type="button" class="px-4 py-2 rounded-md bg-gray-900 text-[#70cfb7]" :disabled="saving">
          <span v-if="!saving">Simpan</span>
          <span v-else>Menunggu...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>