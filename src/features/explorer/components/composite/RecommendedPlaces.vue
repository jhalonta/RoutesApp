<script setup>
import { useRouter } from 'vue-router';
import { usePlaces } from '@/features/explorer/hooks/use-places';
import { logInfo } from '@/utils/logger';

const router = useRouter();
const { recommendedPlaces, categories, activeCategory, setActiveCategory } = usePlaces();

const goToPlace = (placeId) => {
  logInfo(`Navegando al lugar: ${placeId}`);
  router.push(`/place/${placeId}`);
};
</script>

<template>
  <div class="mt-6">
    <h2 class="text-xl font-semibold text-[#E2E8F0] mb-4">Recomendaciones para tu zona</h2>

    <!-- Selector de categorías -->
    <div class="flex overflow-x-auto mb-4 pb-2 no-scrollbar">
      <button
          v-for="category in categories"
          :key="category.id"
          @click="setActiveCategory(category.id)"
          :class="[
          'px-4 py-2 mr-2 rounded-full text-sm whitespace-nowrap transition-all',
          activeCategory === category.id
            ? 'bg-[#2A8AD4] text-white'
            : 'bg-[#1C1F26] text-[#A8BBCF] hover:bg-[#282D38]'
        ]"
      >
        {{ category.name }}
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
            <div class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
              <span class="text-sm ml-1 text-[#E2E8F0]">{{ place.rating }}</span>
              <span class="text-xs ml-1 text-[#A8BBCF]">({{ place.reviews }})</span>
            </div>
          </div>
          <p class="text-sm text-[#A8BBCF] mt-1">{{ place.type }}</p>
        </div>
      </div>
    </div>
    <div class="mt-4 text-center">
      <button class="px-6 py-2 text-sm bg-[#141822] text-[#C7B8E0] rounded-lg hover:bg-[#1A1F2E] transition-all">
        Ver más recomendaciones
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
