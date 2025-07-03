<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUser } from '@/features/explorer/hooks/use-user.js';
import { useVisitHistory } from '@/features/explorer/hooks/use-visit-history';
import ProfileDialog from './ProfileDialog.vue';

const router = useRouter();
const { currentUser } = useUser();
const { recentVisits, loading: historyLoading, formatDate } = useVisitHistory();

const showProfileDialog = ref(false);

const userName = computed(() => {
  return currentUser.value?.name || currentUser.value?.email?.split('@')[0] || 'Usuario';
});

const userEmail = computed(() => {
  return currentUser.value?.email || '';
});

const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase();
});

const hasVisits = computed(() => recentVisits.value.length > 0);

const openProfileDialog = () => {
  showProfileDialog.value = true;
};

const navigateToPlace = (placeId) => {
  router.push(`/place/${placeId}`);
};

const viewFullHistory = () => {
  router.push('/history');
};
</script>

<template>
  <div class="space-y-6">
    <!-- Sección de lugares visitados -->
    <div class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 p-4">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-semibold text-xl text-[#E2E8F0]">Lugares visitados</h2>
        <button
            v-if="hasVisits"
            @click="viewFullHistory"
            class="text-sm text-[#2A8AD4] hover:text-[#3B9BE5] transition-colors"
        >
          Ver todo
        </button>
      </div>

      <div v-if="historyLoading" class="flex justify-center py-8">
        <svg class="animate-spin h-6 w-6 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>

      <div v-else-if="!hasVisits" class="text-center py-8">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-[#3A3E4D] mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <p class="text-[#A8BBCF] text-sm">Aún no has visitado ningún lugar</p>
      </div>

      <div v-else class="space-y-3">
        <div
            v-for="visit in recentVisits"
            :key="visit.id"
            @click="navigateToPlace(visit.placeId)"
            class="bg-[#141822]/50 p-3 rounded-lg hover:bg-[#141822] cursor-pointer transition-all group"
        >
          <div class="flex items-center gap-3">
            <div class="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
              <img
                  :src="visit.placeImage"
                  :alt="visit.placeName"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  @error="$event.target.src = '/images/placeholder-location.jpg'"
              >
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-medium text-[#E2E8F0] truncate">{{ visit.placeName }}</h3>
              <p class="text-xs text-[#A8BBCF] truncate">{{ visit.placeLocation }}</p>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-xs text-[#8B9AB2]">{{ formatDate(visit.visitedAt) }}</span>
                <span class="text-[#3A3E4D]">•</span>
                <span class="text-xs text-[#2A8AD4]">{{ visit.placeType }}</span>
              </div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#3A3E4D] group-hover:text-[#7F63A0] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>

        <button
            @click="viewFullHistory"
            class="w-full mt-4 py-2 text-sm text-[#2A8AD4] hover:bg-[#2A8AD4]/10 rounded-lg transition-colors"
        >
          Ver historial completo
        </button>
      </div>
    </div>

    <!-- Sección de perfil de usuario -->
    <div class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 p-4">
      <h2 class="font-medium text-[#E2E8F0] mb-3">Tu perfil</h2>
      <div class="bg-gradient-to-r from-[#5E3B71]/20 to-[#2A8AD4]/20 p-4 rounded-xl border border-[#3A3E4D]/20">
        <div class="flex items-center">
          <div class="w-12 h-12 rounded-full bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] flex items-center justify-center">
            <span class="text-lg font-bold text-white">{{ userInitial }}</span>
          </div>
          <div class="ml-4">
            <h3 class="font-medium text-[#E2E8F0]">{{ userName }}</h3>
            <p class="text-xs text-[#A8BBCF]">{{ userEmail }}</p>
          </div>
        </div>
        <button @click="openProfileDialog" class="w-full mt-4 flex items-center justify-center py-2 px-4 border border-[#3A3E4D]/50 rounded-lg text-[#E2E8F0] bg-[#141822] hover:bg-[#1A1F2E] transition-all">
          Ver perfil
        </button>
      </div>
    </div>

    <ProfileDialog v-model="showProfileDialog" />
  </div>
</template>

<style scoped>
</style>