<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useVisitHistory } from '@/features/explorer/hooks/use-visit-history';

const router = useRouter();
const {
  allVisits,
  visitStats,
  loading,
  error,
  fetchAllVisits,
  fetchVisitStats,
  formatDate,
  formatDuration
} = useVisitHistory();

const filterType = ref('all');
const searchQuery = ref('');

const placeTypes = computed(() => {
  const types = new Set();
  allVisits.value.forEach(visit => {
    if (visit.placeType) types.add(visit.placeType);
  });
  return Array.from(types);
});

const filteredVisits = computed(() => {
  let visits = allVisits.value;

  if (filterType.value !== 'all') {
    visits = visits.filter(visit => visit.placeType === filterType.value);
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    visits = visits.filter(visit =>
        visit.placeName.toLowerCase().includes(query) ||
        visit.placeLocation.toLowerCase().includes(query)
    );
  }

  return visits;
});

const groupedVisits = computed(() => {
  const groups = {};

  filteredVisits.value.forEach(visit => {
    const date = new Date(visit.visitedAt.seconds * 1000);
    const monthYear = date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' });

    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    groups[monthYear].push(visit);
  });

  return Object.entries(groups).map(([month, visits]) => ({
    month,
    visits
  }));
});

const navigateToPlace = (placeId) => {
  router.push(`/place/${placeId}`);
};

const clearFilters = () => {
  filterType.value = 'all';
  searchQuery.value = '';
};

onMounted(async () => {
  await fetchAllVisits();
  await fetchVisitStats();
});
</script>

<template>
  <div class="min-h-screen bg-[#0D0F17] px-4 py-8">
    <div class="max-w-6xl mx-auto">
      <div class="mb-8">
        <button
            @click="router.go(-1)"
            class="flex items-center text-[#A8BBCF] hover:text-[#E2E8F0] transition-colors mb-4"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Volver
        </button>

        <h1 class="text-3xl font-bold text-[#E2E8F0] mb-2">Tu historial de visitas</h1>
        <p class="text-[#A8BBCF]">Revive tus experiencias y descubre tus lugares favoritos</p>
      </div>

      <div v-if="visitStats" class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div class="bg-[#1C1F26] rounded-xl p-6 border border-[#3A3E4D]/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[#A8BBCF] text-sm">Total de visitas</p>
              <p class="text-2xl font-bold text-[#E2E8F0] mt-1">{{ visitStats.totalVisits }}</p>
            </div>
            <div class="w-12 h-12 bg-[#2A8AD4]/20 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-[#1C1F26] rounded-xl p-6 border border-[#3A3E4D]/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[#A8BBCF] text-sm">Tiempo total</p>
              <p class="text-2xl font-bold text-[#E2E8F0] mt-1">{{ formatDuration(visitStats.totalDuration) }}</p>
            </div>
            <div class="w-12 h-12 bg-[#7F63A0]/20 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#7F63A0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-[#1C1F26] rounded-xl p-6 border border-[#3A3E4D]/20">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[#A8BBCF] text-sm">Tipo favorito</p>
              <p class="text-2xl font-bold text-[#E2E8F0] mt-1">{{ visitStats.favoriteType || 'N/A' }}</p>
            </div>
            <div class="w-12 h-12 bg-[#F4B740]/20 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 p-6 mb-6">
        <div class="flex flex-col md:flex-row gap-4">
          <div class="flex-1">
            <div class="relative">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#3A3E4D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Buscar lugares visitados..."
                  class="w-full pl-10 pr-4 py-2 bg-[#141822] border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] placeholder-[#3A3E4D] focus:outline-none focus:border-[#2A8AD4]"
              >
            </div>
          </div>

          <select
              v-model="filterType"
              class="px-4 py-2 bg-[#141822] border border-[#3A3E4D]/30 rounded-lg text-[#E2E8F0] focus:outline-none focus:border-[#2A8AD4]"
          >
            <option value="all">Todos los tipos</option>
            <option v-for="type in placeTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>

          <button
              v-if="filterType !== 'all' || searchQuery"
              @click="clearFilters"
              class="px-4 py-2 text-sm text-[#A8BBCF] hover:text-[#E2E8F0] transition-colors"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center py-12">
        <svg class="animate-spin h-8 w-8 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>

      <div v-else-if="error" class="bg-red-500/20 text-red-300 p-4 rounded-lg">
        {{ error }}
      </div>

      <div v-else-if="filteredVisits.length === 0" class="text-center py-12">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-[#3A3E4D] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-[#A8BBCF] text-lg">No se encontraron visitas</p>
      </div>

      <div v-else class="space-y-8">
        <div v-for="group in groupedVisits" :key="group.month">
          <h3 class="text-lg font-semibold text-[#E2E8F0] mb-4 capitalize">{{ group.month }}</h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
                v-for="visit in group.visits"
                :key="visit.id"
                @click="navigateToPlace(visit.placeId)"
                class="bg-[#141822] rounded-xl p-4 hover:bg-[#1A1F2E] cursor-pointer transition-all group border border-[#3A3E4D]/20 hover:border-[#3A3E4D]/50"
            >
              <div class="flex gap-4">
                <div class="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                      :src="visit.placeImage"
                      :alt="visit.placeName"
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      @error="$event.target.src = '/images/placeholder-location.jpg'"
                  >
                </div>

                <div class="flex-1 min-w-0">
                  <h4 class="font-semibold text-[#E2E8F0] group-hover:text-[#2A8AD4] transition-colors">
                    {{ visit.placeName }}
                  </h4>
                  <p class="text-sm text-[#A8BBCF] mt-1">{{ visit.placeLocation }}</p>

                  <div class="flex items-center gap-3 mt-3">
                    <span class="text-xs text-[#8B9AB2]">{{ formatDate(visit.visitedAt) }}</span>
                    <span class="text-xs bg-[#2A8AD4]/20 text-[#2A8AD4] px-2 py-1 rounded-full">
                      {{ visit.placeType }}
                    </span>
                    <div v-if="visit.placeRating" class="flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
                      </svg>
                      <span class="text-xs text-[#E2E8F0] ml-1">{{ visit.placeRating }}</span>
                    </div>
                  </div>

                  <div v-if="visit.duration" class="mt-2">
                    <span class="text-xs text-[#7F63A0]">
                      Duración: {{ formatDuration(visit.duration) }}
                    </span>
                  </div>
                </div>

                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#3A3E4D] group-hover:text-[#7F63A0] transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>