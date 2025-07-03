<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePlaces } from '@/features/explorer/hooks/use-places.js';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import { useSearchStore } from '@/features/explorer/stores/search-store';
import { useVisitHistory } from '@/features/explorer/hooks/use-visit-history';
import { useFavorites } from '@/features/explorer/hooks/use-favorites';
import { logInfo, logError } from '@/utils/logger.js';

const ITEMS_PER_PAGE = 12;

const router = useRouter();
const preferencesStore = usePreferencesStore();
const searchStore = useSearchStore();
const { recommendedPlaces, loading, error, refreshRecommendations } = usePlaces();
const { recordVisit } = useVisitHistory();
const {
  loadFavorites,
  toggleFavorite,
  isFavorite,
  isLoading,
  isAuthenticated,
  checkAuthentication
} = useFavorites();

const visibleCount = ref(ITEMS_PER_PAGE);
const isRefreshing = ref(false);

const displayPlaces = computed(() => {
  if (searchStore.isActive && searchStore.searchResults) {
    return searchStore.searchResults;
  }
  return recommendedPlaces.value || [];
});

const displayTitle = computed(() => {
  if (searchStore.isActive) {
    const resultsCount = searchStore.searchResults?.length || 0;
    return resultsCount > 0
        ? `Encontramos ${resultsCount} lugares para ti`
        : 'No encontramos resultados';
  }
  return 'Sigue explorando y creando recuerdos inolvidables';
});

const hasValidRecommendations = computed(() => {
  return displayPlaces.value && Array.isArray(displayPlaces.value) && displayPlaces.value.length > 0;
});

const visiblePlaces = computed(() => {
  if (!displayPlaces.value || !Array.isArray(displayPlaces.value)) {
    return [];
  }
  return displayPlaces.value.slice(0, visibleCount.value);
});

const placesCount = computed(() => {
  return displayPlaces.value?.length || 0;
});

onMounted(async () => {
  await checkAuthentication();
  if (isAuthenticated.value) {
    await loadFavorites();
  }
});

watch(
    () => preferencesStore.preferences,
    async (newPreferences, oldPreferences) => {
      if (newPreferences && JSON.stringify(newPreferences) !== JSON.stringify(oldPreferences)) {
        logInfo('Preferencias cambiadas, refrescando recomendaciones...');
        await refreshRecommendationsReactive();
      }
    },
    { deep: true }
);

watch(
    () => preferencesStore.isValid,
    async (isValid) => {
      if (isValid) {
        logInfo('Preferencias válidas, obteniendo recomendaciones...');
        await refreshRecommendationsReactive();
      }
    }
);

watch(displayPlaces, () => {
  visibleCount.value = ITEMS_PER_PAGE;
});

const refreshRecommendationsReactive = async () => {
  if (isRefreshing.value || searchStore.isActive) return;

  isRefreshing.value = true;
  try {
    if (refreshRecommendations) {
      await refreshRecommendations();
    }
  } catch (err) {
    logInfo(`Error al refrescar recomendaciones: ${err.message}`);
  } finally {
    isRefreshing.value = false;
  }
};

const goToPlace = async (placeId) => {
  logInfo(`Navegando al lugar: ${placeId}`);

  const place = displayPlaces.value.find(p => p.id === placeId);
  if (place) {
    try {
      await recordVisit(place);
    } catch (err) {
      logError('Error registrando visita: ' + err.message);
    }
  }

  router.push(`/place/${placeId}`);
};

const handleFavoriteClick = async (event, place) => {
  event.stopPropagation();

  const result = await toggleFavorite(place);
  if (!result.success && result.needsAuth) {
    router.push('/login');
  }
};

const loadMore = () => {
  if (isRefreshing.value || searchStore.isSearching) return;
  visibleCount.value += ITEMS_PER_PAGE;
};

const getCardClasses = (place) => {
  const baseClasses = "rounded-2xl shadow-lg overflow-hidden cursor-pointer transition-all duration-500 transform";
  const ranking = place.lightfmRanking || 999;

  if (ranking === 1) {
    return `${baseClasses} bg-gradient-to-br from-[#1C1F26] to-[#2A2F3A] border-2 border-[#2A8AD4]/60 ring-2 ring-[#2A8AD4]/20 hover:shadow-xl hover:shadow-[#2A8AD4]/20 hover:scale-[1.02] hover:border-[#2A8AD4]`;
  } else if (ranking === 2) {
    return `${baseClasses} bg-gradient-to-br from-[#1C1F26] to-[#252A36] border-2 border-gray-300/50 ring-3 ring-gray-300/15 hover:shadow-xl hover:shadow-gray-300/15 hover:scale-[1.02] hover:border-gray-200`;
  } else if (ranking === 3) {
    return `${baseClasses} bg-gradient-to-br from-[#1C1F26] to-[#252A36] border-2 border-orange-400/40 ring-2 ring-orange-400/10 hover:shadow-xl hover:shadow-orange-400/10 hover:scale-[1.02] hover:border-orange-300`;
  } else {
    return `${baseClasses} bg-gradient-to-br from-[#1C1F26] to-[#222733] border border-[#3A3E4D]/30 hover:shadow-lg hover:border-[#4A5E7D] hover:scale-[1.01]`;
  }
};

const getRankingIndicator = (place) => {
  const ranking = place.lightfmRanking || 999;

  if (ranking === 1) {
    return { icon: '🥇', label: '1º' };
  } else if (ranking === 2) {
    return { icon: '🥈', label: '2º' };
  } else if (ranking === 3) {
    return { icon: '🥉', label: '3º' };
  }
  return null;
};
</script>

<template>
  <div class="mt-1">
    <h2 class="text-2xl font-bold text-[#E2E8F0] mb-6 leading-relaxed">
      {{ displayTitle }}
    </h2>

    <div v-if="loading || isRefreshing || searchStore.isSearching" class="flex flex-col items-center justify-center my-8">
      <svg class="animate-spin h-8 w-8 text-[#2A8AD4] mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p class="text-[#A8BBCF] text-sm">
        {{ searchStore.isSearching ? 'Buscando lugares...' : isRefreshing ? 'Actualizando recomendaciones...' : 'Cargando lugares...' }}
      </p>
    </div>

    <div v-else-if="error" class="bg-red-500/20 text-red-300 p-4 rounded-lg my-4">
      {{ error }}
    </div>

    <div v-else-if="searchStore.isActive && !hasValidRecommendations" class="text-center py-12">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-[#3A3E4D] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-[#A8BBCF] text-lg mb-2">No encontramos lugares que coincidan con tu búsqueda</p>
      <p class="text-[#8B9AB2] text-sm">Intenta con otros términos</p>
    </div>

    <div v-else-if="hasValidRecommendations" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div
          v-for="place in visiblePlaces"
          :key="`${place.id}-${searchStore.isActive ? 'search' : 'recommend'}`"
          @click="goToPlace(place.id)"
          :class="getCardClasses(place)"
          class="relative group"
      >
        <div
            v-if="getRankingIndicator(place) && !searchStore.isActive"
            class="absolute top-3 left-3 z-20 bg-[#1C1F26]/80 backdrop-blur-sm rounded-full p-2 flex items-center gap-2 border border-white/10"
        >
          <span class="text-lg">{{ getRankingIndicator(place).icon }}</span>
          <span class="text-white text-sm font-bold">{{ getRankingIndicator(place).label }}</span>
        </div>

        <div class="absolute top-3 right-3 z-20 flex items-center gap-2">
          <div
              v-if="place.lightfmRanking === 1 && !searchStore.isActive"
              class="bg-[#2A8AD4] text-white px-3 py-1 rounded-full text-xs font-bold flex items-center"
          >
            ⭐ TOP
          </div>

          <button
              @click="handleFavoriteClick($event, place)"
              class="bg-[#1C1F26]/80 backdrop-blur-sm p-2 rounded-full border border-white/10 hover:bg-[#1C1F26] transition-all duration-300 transform hover:scale-110"
          >
            <svg
                v-if="isLoading(place.id)"
                class="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 transition-all duration-300"
                :class="isFavorite(place.id) ? 'text-red-500' : 'text-white hover:text-red-400'"
                :fill="isFavorite(place.id) ? 'currentColor' : 'none'"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        <div class="relative h-48 w-full overflow-hidden">
          <img
              :src="place.image"
              :alt="place.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              @error="$event.target.src = '/images/placeholder-location.jpg'"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          <div
              v-if="place.lightfmRanking <= 3 && !searchStore.isActive"
              class="absolute inset-0 bg-gradient-to-t from-transparent via-white/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          ></div>
          <div class="absolute bottom-3 left-3 flex items-center">
            <div class="bg-[#1C1F26]/90 backdrop-blur-sm p-2 rounded-full mr-2 border border-white/10">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <span class="text-white text-sm font-medium drop-shadow-lg">{{ place.location }}</span>
          </div>
        </div>

        <div class="p-5">
          <div class="flex justify-between items-start mb-3">
            <h3 class="font-semibold text-[#E2E8F0] text-lg leading-tight pr-2">{{ place.name }}</h3>
            <div class="flex items-center ml-2 flex-shrink-0 bg-[#2A2F3A] rounded-lg px-2 py-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
              <span class="text-sm ml-1 text-[#E2E8F0] font-medium">{{ place.rating }}</span>
              <span class="text-xs ml-1 text-[#A8BBCF]">({{ place.reviews }})</span>
            </div>
          </div>

          <div class="flex items-center mb-3">
            <span class="bg-[#2A8AD4]/20 text-[#2A8AD4] px-3 py-1 rounded-full text-xs font-medium">{{ place.type }}</span>
          </div>

          <p v-if="place.descripcion_corta" class="text-sm text-[#8B9AB2] mb-3 line-clamp-2 leading-relaxed">{{ place.descripcion_corta }}</p>

          <div v-if="place.tiempo_estimado" class="flex items-center text-xs text-[#A8BBCF] bg-[#2A2F3A]/50 rounded-lg px-3 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2 text-[#2A8AD4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="font-medium">{{ place.tiempo_estimado }}</span>
          </div>
        </div>

        <div
            v-if="place.lightfmRanking <= 3 && !searchStore.isActive"
            class="absolute inset-0 border-2 border-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            :class="{
            'border-[#2A8AD4]/50': place.lightfmRanking === 1,
            'border-gray-300/50': place.lightfmRanking === 2,
            'border-orange-400/50': place.lightfmRanking === 3
          }"
        ></div>
      </div>
    </div>

    <div v-else-if="!searchStore.isActive" class="text-center py-12">
      <p class="text-[#A8BBCF] text-lg mb-2">No hay lugares disponibles</p>
      <p class="text-[#8B9AB2] text-sm mb-4">Ajusta tus preferencias para obtener mejores recomendaciones</p>
      <button
          @click="refreshRecommendationsReactive"
          class="px-6 py-2 bg-[#2A8AD4] text-white rounded-lg hover:bg-[#2A8AD4]/80 transition-colors"
          :disabled="isRefreshing"
      >
        {{ isRefreshing ? 'Actualizando...' : 'Actualizar recomendaciones' }}
      </button>
    </div>

    <div v-if="hasValidRecommendations && visibleCount < placesCount" class="mt-12 text-center">
      <button
          @click="loadMore"
          class="px-8 py-3 text-sm bg-gradient-to-r from-[#141822] to-[#1A1F2E] text-[#C7B8E0] rounded-xl hover:from-[#1A1F2E] hover:to-[#1F2433] transition-all duration-300 flex items-center justify-center mx-auto border border-[#3A3E4D]/30 hover:border-[#4A5E7D] shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12H8m0 0l4-4m-4 4l4 4" />
        </svg>
        Ver más destinos
      </button>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.group:hover .animate-shimmer {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}
</style>