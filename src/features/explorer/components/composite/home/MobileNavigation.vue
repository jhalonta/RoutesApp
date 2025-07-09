<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import ProfileDialog from './ProfileDialog.vue';

defineOptions({
  inheritAttrs: false
});

const router = useRouter();
const showProfileDialog = ref(false);

const navigateToExplorer = () => {
  router.push('/');
};

const navigateToHistory = () => {
  router.push('/history');
};

const navigateToMap = () => {
  router.push('/map');
};

const navigateToFavorites = () => {
  router.push('/favorites');
};

const openProfileDialog = () => {
  showProfileDialog.value = true;
};
</script>

<template>
  <nav v-bind="$attrs">
    <div class="lg:hidden fixed bottom-0 left-0 right-0 bg-[#1C1F26] border-t border-[#3A3E4D]/20 py-2">
      <div class="flex justify-around">
        <button @click="navigateToExplorer" class="flex flex-col items-center px-4 py-2 text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
          </svg>
          <span class="text-xs mt-1">Explorar</span>
        </button>
        <button @click="navigateToHistory" class="flex flex-col items-center px-4 py-2 text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span class="text-xs mt-1">Historial</span>
        </button>
        <button @click="navigateToMap" class="flex flex-col items-center px-4 py-2 text-white">
          <div class="w-10 h-10 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
            </svg>
          </div>
        </button>
        <button @click="navigateToFavorites" class="flex flex-col items-center px-4 py-2 text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
          </svg>
          <span class="text-xs mt-1">Guardados</span>
        </button>
        <button @click="openProfileDialog" class="flex flex-col items-center px-4 py-2 text-[#7F63A0]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          <span class="text-xs mt-1">Perfil</span>
        </button>
      </div>
    </div>

    <!-- Profile Dialog -->
    <ProfileDialog v-model="showProfileDialog" />
  </nav>
</template>

<style scoped>
</style>