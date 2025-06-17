<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { usePlaces } from '@/features/explorer/hooks/use-places.js';
import { useCategories } from '@/features/explorer/hooks/use-categories.js';
import { logInfo } from '@/utils/logger.js';

const router = useRouter();
const { recommendedPlaces, categoryPlaces, loading, error, fetchPlacesByCategory } = usePlaces();
const { activeCategory } = useCategories();

const isLoadingMore = ref(false);

const goToPlace = (placeId) => {
  logInfo(`Navegando al lugar: ${placeId}`);
  router.push(`/place/${placeId}`);
};

const loadMore = async () => {
  if (isLoadingMore.value) return;

  isLoadingMore.value = true;
  await new Promise(resolve => setTimeout(resolve, 1000));
  isLoadingMore.value = false;
};

watch(activeCategory, async (newCategory) => {
  if (newCategory !== 'todas') {
    await fetchPlacesByCategory(newCategory);
  }
}, { immediate: true });
</script>

<template>
  <div class="mt-6">
    <h2 class="text-xl font-semibold text-[#E2E8F0] mb-4">  Sigue explorando y creando recuerdos inolvidables</h2>

    <div v-if="loading" class="flex justify-center my-8">
      <svg class="animate-spin h-8 w-8 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <div v-else-if="error" class="bg-red-500/20 text-red-300 p-4 rounded-lg my-4">
      {{ error }}
    </div>

    <div v-else-if="activeCategory !== 'todas' && categoryPlaces.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
          v-for="place in categoryPlaces"
          :key="place.id"
          @click="goToPlace(place.id)"
          class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 overflow-hidden cursor-pointer hover:shadow-lg hover:border-[#3A3E4D] transition-all"
      >
        <div class="relative h-48 w-full overflow-hidden">
          <img
              :src="place.image"
              :alt="place.name"
              class="w-full h-full object-cover"
              @error="$event.target.src = '/images/placeholder-location.jpg'"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
          <div class="absolute bottom-3 left-3 flex items-center">
            <div class="bg-[#1C1F26]/80 p-1 rounded-full mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <span class="text-white text-sm">{{ place.location }}</span>
          </div>
        </div>

        <div class="p-4">
          <div class="flex justify-between items-start">
            <h3 class="font-medium text-[#E2E8F0]">{{ place.name }}</h3>
            <div class="flex items-center ml-2 flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
              <span class="text-sm ml-1 text-[#E2E8F0]">{{ place.rating }}</span>
              <span class="text-xs ml-1 text-[#A8BBCF]">({{ place.reviews }})</span>
            </div>
          </div>
          <p class="text-sm text-[#A8BBCF] mt-1">{{ place.type }}</p>
          <p v-if="place.descripcion_corta" class="text-sm text-[#8B9AB2] mt-2 line-clamp-2">{{ place.descripcion_corta }}</p>
          <div v-if="place.tiempo_estimado" class="flex items-center mt-2 text-xs text-[#A8BBCF]">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ place.tiempo_estimado }}
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="recommendedPlaces.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
          v-for="place in recommendedPlaces"
          :key="place.id"
          @click="goToPlace(place.id)"
          class="bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 overflow-hidden cursor-pointer hover:shadow-lg hover:border-[#3A3E4D] transition-all"
      >
        <div class="relative h-48 w-full overflow-hidden">
          <img :src="place.image" :alt="place.name" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
          <div class="absolute bottom-3 left-3 flex items-center">
            <div class="bg-[#1C1F26]/80 p-1 rounded-full mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <span class="text-white text-sm">{{ place.location }}</span>
          </div>
        </div>
        <div class="p-4">
          <div class="flex justify-between items-start">
            <h3 class="font-medium text-[#E2E8F0]">{{ place.name }}</h3>
            <div class="flex items-center ml-2 flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
              <span class="text-sm ml-1 text-[#E2E8F0]">{{ place.rating }}</span>
              <span class="text-xs ml-1 text-[#A8BBCF]">({{ place.reviews }})</span>
            </div>
          </div>
          <p class="text-sm text-[#A8BBCF] mt-1">{{ place.type }}</p>
          <p v-if="place.descripcion_corta" class="text-sm text-[#8B9AB2] mt-2 line-clamp-2">{{ place.descripcion_corta }}</p>
          <div v-if="place.tiempo_estimado" class="flex items-center mt-2 text-xs text-[#A8BBCF]">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ place.tiempo_estimado }}
          </div>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-8 text-[#A8BBCF]">
      No se encontraron lugares para esta selección
    </div>

    <div v-if="(categoryPlaces.length > 0 || recommendedPlaces.length > 0)" class="mt-4 text-center">
      <button
          @click="loadMore"
          class="px-6 py-2 text-sm bg-[#141822] text-[#C7B8E0] rounded-lg hover:bg-[#1A1F2E] transition-all flex items-center justify-center mx-auto"
          :disabled="isLoadingMore"
      >
        <template v-if="isLoadingMore">
          <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-[#C7B8E0]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando...
        </template>
        <template v-else>
          Ver más recomendaciones
        </template>
      </button>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>