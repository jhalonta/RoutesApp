<script setup>
import { ref } from 'vue';
import PreferencesModal from './PreferencesModal.vue';
import { logInfo } from '@/utils/logger';

const showPreferencesModal = ref(false);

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
  <section class="lg:hidden px-4 pt-4 space-y-4">
    <div class="space-y-2">
      <h2 class="font-medium text-[#C7B8E0]">Elige tu estilo de recorrido</h2>
      <p class="text-sm text-[#A8BBCF]">Personaliza tu experiencia turística</p>
      <div class="rounded-lg bg-[#141822]/50 p-3 flex items-center justify-between" @click="openPreferencesModal">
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

    <PreferencesModal
        v-model="showPreferencesModal"
        sidebar-width="w-full"
        @save-preferences="handleSavePreferences"
    />
  </section>
</template>

<style scoped>
</style>