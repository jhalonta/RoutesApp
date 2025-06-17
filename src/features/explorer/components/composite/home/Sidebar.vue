<script setup>
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import PreferencesModal from './PreferencesModal.vue';
import { logInfo } from '@/utils/logger';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['toggleSidebar']);

const router = useRouter();
const { currentUser } = useUser();

const showPreferencesModal = ref(false);

watch(showPreferencesModal, (newValue) => {
  if (newValue) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
});

const goToProfile = () => {
  router.push('/profile');
};

const toggleSidebar = () => {
  emit('toggleSidebar');
};

const openPreferencesModal = () => {
  showPreferencesModal.value = true;
};

const handleSavePreferences = async (preferences) => {
  logInfo('Preferencias recibidas para procesar con LightfmService');

  try {
    console.log('Preferencias:', preferences);
  } catch (error) {
    console.error('Error procesando preferencias:', error);
  }
};
</script>

<template>
  <div :class="['hidden lg:block fixed top-[61px] left-0 bottom-0 z-40 bg-[#1C1F26] border-r border-[#3A3E4D]/20 overflow-y-auto transition-all duration-300', isOpen ? 'w-72' : 'w-20']">
    <div class="flex flex-col h-full">
      <div :class="['p-4 border-b border-[#3A3E4D]/20 flex items-center transition-all', isOpen ? 'justify-between' : 'justify-center']">
        <h3 :class="`font-medium text-[#C7B8E0] ${isOpen ? 'block' : 'hidden'}`">Navegación</h3>
        <button @click="toggleSidebar" class="p-1 rounded-md hover:bg-[#141822] text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path v-if="isOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div class="lg:hidden p-4 border-b border-[#3A3E4D]/20">
        <div class="relative w-full">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
              type="text"
              class="w-full py-2 pl-10 pr-4 bg-[#141822] border border-[#3A3E4D]/50 rounded-lg focus:ring-[#7F63A0] focus:border-[#7F63A0] text-[#E2E8F0] placeholder-[#6A7280] transition-all"
              placeholder="Buscar..."
          />
        </div>
      </div>

      <div class="p-4 space-y-2">
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Recientes</span>
        </a>
        <a href="#" class="flex items-center justify-center p-2 rounded-lg hover:bg-[#141822] text-[#E2E8F0] transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" :class="[isOpen ? 'h-5 w-5 mr-3' : 'h-7 w-7', 'text-[#7F63A0] transition-all']" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          <span :class="isOpen ? 'block flex-grow' : 'hidden'">Mis favoritos</span>
        </a>
      </div>

      <div class="border-b border-[#3A3E4D]/20 my-2"></div>

      <div v-if="isOpen" class="p-4 mt-auto">
        <h2 class="font-medium text-[#C7B8E0] mb-1">Elige tu estilo de recorrido</h2>
        <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>
        <div class="rounded-lg bg-[#141822]/50 p-3 flex items-center justify-between mt-2 cursor-pointer hover:bg-[#141822]/70 transition-all" @click="openPreferencesModal">
          <div class="flex items-center">
            <div class="w-10 h-10 bg-[#2A8AD4]/20 rounded-lg flex items-center justify-center mr-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </div>
            <div>
              <h3 class="font-medium text-[#E2E8F0]">Aventurero</h3>
              <p class="text-xs text-[#A8BBCF]">Personaliza tus preferencias</p>
            </div>
          </div>
          <button class="p-2 bg-[#5E3B71]/20 rounded-lg hover:bg-[#5E3B71]/30 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>

  <div class="hidden lg:block" :class="isOpen ? 'w-72' : 'w-20'"></div>

  <PreferencesModal
      v-model="showPreferencesModal"
      :sidebar-width="isOpen ? 'w-72' : 'w-40'"
      @save-preferences="handleSavePreferences"
  />
</template>

<style scoped>
.transition-all {
  transition-property: all;
}
</style>