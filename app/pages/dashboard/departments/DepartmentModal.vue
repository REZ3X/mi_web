<script setup lang="ts">
import { ref, watch, computed, toRef } from "vue";

const props = defineProps<{
  modelValue: boolean;
  department: { id?: string; name?: string } | null;
}>();

const department = toRef(props, "department");

const emit = defineEmits<{
  (e: "update:modelValue", val: boolean): void;
  (e: "saved", dept: { id: string; name: string }): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const name = ref("");
const saving = ref(false);
const error = ref("");

watch(
  department,
  (v) => {
    name.value = v?.name ?? "";
    error.value = "";
  },
  { immediate: true },
);

async function close() {
  if (saving.value) return;
  visible.value = false;
}

async function save() {
  error.value = "";
  const trimmed = (name.value ?? "").trim();
  if (!trimmed) {
    error.value = "Name is required";
    return;
  }

  saving.value = true;
  try {
    let res;
    if (props.department && props.department.id) {
      res = await $fetch<{ id: string; name: string }>(
        `http://localhost:8000/api/departments/${props.department.id}`,
        {
          method: "PUT",
          body: { name: trimmed },
          credentials: "include",
        },
      );
    } else {
      res = await $fetch<{ id: string; name: string }>(`http://localhost:8000/api/departments`, {
        method: "POST",
        body: { name: trimmed },
        credentials: "include",
      });
    }

    emit("saved", res);
    visible.value = false;
  } catch (e: any) {
    error.value = e?.data?.message ?? e?.message ?? "Failed to save department";
  } finally {
    saving.value = false;
  }
}

</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center"
  >
    <div class="absolute inset-0 bg-black/40" @click="close"></div>

    <div class="bg-white rounded-lg shadow-lg z-10 w-full max-w-md p-6">
      <h3 class="text-lg font-semibold mb-3">
        {{
          department && department.id ? "Edit Departemen" : "Tambah Departemen"
        }}
      </h3>

      <div class="space-y-3">
        <label class="block text-sm text-gray-700">Nama Departemen</label>
        <input
          v-model="name"
          type="text"
          class="w-full px-3 py-2 border rounded-md outline-none focus:ring-1 focus:ring-gray-900"
          :disabled="saving"
          placeholder="e.g. IT"
        />
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button
          @click="close"
          type="button"
          class="px-4 py-2 rounded-md border bg-white text-gray-700"
          :disabled="saving"
        >
          Batal
        </button>
        <button
          @click="save"
          type="button"
          class="px-4 py-2 rounded-md bg-gray-900 text-[#70cfb7] font-medium"
          :disabled="saving"
        >
          <span v-if="!saving">Simpan</span>
          <span v-else>Menunggu...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* small transitions that match project look */
</style>
