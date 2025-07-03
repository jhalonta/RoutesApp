<script setup>
import { ref, computed, watch } from 'vue';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import { logInfo } from '@/utils/logger';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue']);

const { currentUser, updateUserData } = useUser();
const isUpdating = ref(false);
const isEditing = ref(false);
const formData = ref({
  name: '',
  email: ''
});

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const userInitial = computed(() => {
  const name = formData.value.name || formData.value.email?.split('@')[0] || 'U';
  return name.charAt(0).toUpperCase();
});

watch(() => currentUser.value, (user) => {
  if (user) {
    formData.value = {
      name: user.name || '',
      email: user.email || ''
    };
  }
}, { immediate: true });

const handleClose = () => {
  isOpen.value = false;
  isEditing.value = false;
};

const handleEdit = () => {
  isEditing.value = true;
};

const handleCancel = () => {
  isEditing.value = false;
  formData.value = {
    name: currentUser.value?.name || '',
    email: currentUser.value?.email || ''
  };
};

const handleSave = async () => {
  isUpdating.value = true;

  try {
    await updateUserData({
      name: formData.value.name
    });

    isEditing.value = false;
    logInfo('Perfil actualizado correctamente');
  } finally {
    isUpdating.value = false;
  }
};
</script>

<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="isOpen" class="fixed inset-0 z-[9999] overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen px-4 py-8">
          <div
              class="fixed inset-0 transition-opacity bg-black/80 backdrop-blur-md"
              @click="handleClose"
          ></div>

          <div class="relative w-full max-w-md transform transition-all">
            <div class="bg-gradient-to-b from-[#1C1F26] to-[#141822] rounded-2xl shadow-2xl border border-[#3A3E4D]/20 overflow-hidden">
              <div class="relative px-6 pt-6">
                <button
                    @click="handleClose"
                    class="absolute right-4 top-4 rounded-full p-2 hover:bg-white/10 transition-all duration-200 group"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#A8BBCF] group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div class="text-center">
                  <div class="relative inline-block">
                    <div class="w-28 h-28 rounded-full bg-gradient-to-br from-[#7F63A0] via-[#5E3B71] to-[#2A8AD4] flex items-center justify-center shadow-2xl ring-4 ring-[#1C1F26] ring-offset-4 ring-offset-[#141822]">
                      <span class="text-4xl font-bold text-white">{{ userInitial }}</span>
                    </div>
                    <div v-if="!isEditing" class="absolute bottom-0 right-0 bg-[#7F63A0] rounded-full p-2 shadow-lg">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>

                  <h2 class="mt-4 text-2xl font-semibold text-white">Mi Perfil</h2>
                  <p class="mt-1 text-sm text-[#A8BBCF]">Gestiona tu información personal</p>
                </div>
              </div>

              <div class="px-6 py-6 space-y-5">
                <div class="space-y-2">
                  <label class="flex items-center gap-2 text-sm font-medium text-[#A8BBCF]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Nombre
                  </label>
                  <div class="relative">
                    <input
                        v-if="isEditing"
                        v-model="formData.name"
                        type="text"
                        class="w-full px-4 py-3 bg-[#0D0F16] border border-[#3A3E4D]/30 rounded-xl text-[#E2E8F0] placeholder-[#6B7280] focus:outline-none focus:border-[#7F63A0] focus:ring-2 focus:ring-[#7F63A0]/20 transition-all duration-200"
                        placeholder="Ingresa tu nombre"
                    />
                    <div v-else class="px-4 py-3 bg-[#0D0F16]/50 border border-[#3A3E4D]/20 rounded-xl">
                      <p class="text-[#E2E8F0] font-medium">
                        {{ formData.name || 'Sin nombre' }}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="space-y-2">
                  <label class="flex items-center gap-2 text-sm font-medium text-[#A8BBCF]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Correo electrónico
                  </label>
                  <div class="px-4 py-3 bg-[#0D0F16]/50 border border-[#3A3E4D]/20 rounded-xl">
                    <p class="text-[#E2E8F0] font-medium">
                      {{ formData.email }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="px-6 pb-6">
                <div class="flex gap-3">
                  <button
                      v-if="!isEditing"
                      @click="handleEdit"
                      class="flex-1 py-3 px-6 bg-gradient-to-r from-[#7F63A0] to-[#5E3B71] text-white font-medium rounded-xl hover:shadow-lg hover:shadow-[#7F63A0]/25 transform hover:scale-[1.02] transition-all duration-200"
                  >
                    Editar perfil
                  </button>

                  <template v-else>
                    <button
                        @click="handleCancel"
                        class="flex-1 py-3 px-6 bg-[#1C1F26] text-[#E2E8F0] font-medium rounded-xl border border-[#3A3E4D]/30 hover:bg-[#252833] transition-all duration-200"
                    >
                      Cancelar
                    </button>

                    <button
                        @click="handleSave"
                        :disabled="isUpdating"
                        class="flex-1 py-3 px-6 bg-gradient-to-r from-[#7F63A0] to-[#5E3B71] text-white font-medium rounded-xl hover:shadow-lg hover:shadow-[#7F63A0]/25 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                    >
                      <svg v-if="isUpdating" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Guardar cambios
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dialog-enter-active, .dialog-leave-active {
  transition: opacity 0.3s ease-out;
}

.dialog-enter-from, .dialog-leave-to {
  opacity: 0;
}

.dialog-enter-active .relative,
.dialog-leave-active .relative {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dialog-enter-from .relative {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}

.dialog-leave-to .relative {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}
</style>