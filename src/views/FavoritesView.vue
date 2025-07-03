<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useFavorites } from '@/features/explorer/hooks/use-favorites';
import { logInfo, logError } from '@/utils/logger';

const router = useRouter();
const { getUserFavorites, toggleFavorite, isLoading } = useFavorites();

const favorites = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  await loadUserFavorites();
});

const loadUserFavorites = async () => {
  loading.value = true;
  error.value = null;

  try {
    const favoritesData = await getUserFavorites();
    favorites.value = favoritesData;
    logInfo(`Favoritos cargados: ${favorites.value.length}`);
  } catch (err) {
    logError('Error cargando favoritos: ' + err.message);
    error.value = 'Error al cargar tus lugares favoritos';
  } finally {
    loading.value = false;
  }
};

const goToPlace = (placeId) => {
  logInfo(`Navegando al lugar: ${placeId}`);
  router.push(`/place/${placeId}`);
};

const handleRemoveFavorite = async (event, place) => {
  event.stopPropagation();

  const result = await toggleFavorite({
    id: place.placeId,
    name: place.placeName,
    image: place.placeImage,
    location: place.placeLocation,
    rating: place.placeRating,
    type: place.placeType
  });

  if (result.success) {
    favorites.value = favorites.value.filter(fav => fav.placeId !== place.placeId);
  }
};

const formatDate = (timestamp) => {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const goBack = () => {
  router.back();
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-[#0F1116] to-[#1A1D26]">
    <header class="sticky top-0 z-20 bg-gradient-to-r from-[#141822]/98 to-[#1A1D26]/98 backdrop-blur-xl border-b border-[#2A2F3A]/30">
      <div class="container mx-auto px-4">
        <div class="h-20 flex items-center relative">
          <button
              @click="goBack"
              class="group absolute left-4 flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2A2F3A]/0 to-[#2A2F3A]/0 hover:from-[#2A2F3A]/50 hover:to-[#3A3E4D]/50 transition-all duration-300"
          >
            <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#2A8AD4]/0 to-[#4FAEE8]/0 group-hover:from-[#2A8AD4]/20 group-hover:to-[#4FAEE8]/20 transition-all duration-300"></div>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#A8BBCF] group-hover:text-white transition-all duration-300 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span class="sr-only">Volver</span>
          </button>

          <div class="flex-1 flex flex-col items-center justify-center">
            <div class="flex items-baseline gap-3">
              <h1 class="text-3xl font-bold bg-gradient-to-r from-[#E2E8F0] via-[#4FAEE8] to-[#2A8AD4] bg-clip-text text-transparent">
                Mis Favoritos
              </h1>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[#4FAEE8]/60" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <p class="text-[#8B9AB2] text-sm mt-1">Accede rápidamente a tus lugares preferidos</p>
          </div>

          <div v-if="!loading && favorites.length > 0" class="absolute right-4 flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-[#2A2F3A]/50 to-[#3A3E4D]/50 rounded-2xl border border-[#4A5E7D]/20">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-[#4FAEE8] rounded-full animate-pulse"></div>
              <span class="text-2xl font-bold text-[#E2E8F0]">{{ favorites.length }}</span>
            </div>
            <span class="text-sm text-[#A8BBCF] font-medium">{{ favorites.length === 1 ? 'lugar' : 'lugares' }}</span>
          </div>
        </div>
      </div>
    </header>

    <main class="container mx-auto px-4 py-8">
      <div v-if="loading" class="flex flex-col items-center justify-center py-20">
        <div class="relative">
          <svg class="animate-spin h-12 w-12 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <div class="absolute inset-0 animate-ping">
            <svg class="h-12 w-12 text-[#2A8AD4] opacity-20" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            </svg>
          </div>
        </div>
        <p class="text-[#A8BBCF] mt-4 text-lg">Cargando tus favoritos...</p>
      </div>

      <div v-else-if="error" class="max-w-2xl mx-auto mt-12">
        <div class="bg-gradient-to-br from-red-500/10 to-red-600/10 backdrop-blur-sm border border-red-500/20 text-red-300 p-8 rounded-2xl flex items-center gap-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 class="font-semibold text-lg mb-1">Error al cargar favoritos</h3>
            <p>{{ error }}</p>
          </div>
        </div>
      </div>

      <div v-else-if="favorites.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
        <div class="relative mb-6">
          <div class="absolute inset-0 bg-[#2A8AD4]/20 rounded-full blur-3xl"></div>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 text-[#3A3E4D] relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-[#E2E8F0] mb-3">No tienes favoritos todavía</h2>
        <p class="text-[#A8BBCF] mb-8 max-w-md text-lg">Explora lugares increíbles y guarda tus preferidos para acceder a ellos rápidamente</p>
        <button
            @click="router.push('/')"
            class="group px-8 py-4 bg-gradient-to-r from-[#2A8AD4] to-[#4FAEE8] text-white rounded-xl hover:shadow-lg hover:shadow-[#2A8AD4]/25 transition-all duration-300 font-semibold text-lg flex items-center gap-3"
        >
          <span>Explorar lugares</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>

      <div v-else>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <div
              v-for="favorite in favorites"
              :key="favorite.id"
              @click="goToPlace(favorite.placeId)"
              class="group bg-gradient-to-br from-[#1C1F26] to-[#222733] rounded-2xl overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-[#2A8AD4]/10 transition-all duration-500 transform hover:scale-[1.03] border border-[#3A3E4D]/20 hover:border-[#2A8AD4]/40"
          >
            <div class="relative h-56 overflow-hidden">
              <img
                  :src="favorite.placeImage"
                  :alt="favorite.placeName"
                  class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  @error="$event.target.src = '/images/placeholder-location.jpg'"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-300"></div>

              <button
                  @click="handleRemoveFavorite($event, favorite)"
                  class="absolute top-4 right-4 bg-black/40 backdrop-blur-md p-3 rounded-xl border border-white/10 hover:bg-red-500/30 hover:border-red-500/50 transition-all duration-300 group/btn"
              >
                <svg
                    v-if="isLoading(favorite.placeId)"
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
                    class="h-5 w-5 text-red-400 group-hover/btn:text-red-300 transition-colors"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>

              <div class="absolute bottom-4 left-4 right-4">
                <div class="flex items-center gap-2 mb-3">
                  <div class="bg-black/40 backdrop-blur-md p-2 rounded-lg border border-white/10">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#4FAEE8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                  </div>
                  <span class="text-white text-sm font-medium drop-shadow-lg line-clamp-1">{{ favorite.placeLocation }}</span>
                </div>
              </div>
            </div>

            <div class="p-5 space-y-3">
              <h3 class="font-bold text-[#E2E8F0] text-lg line-clamp-1 group-hover:text-[#4FAEE8] transition-colors">
                {{ favorite.placeName }}
              </h3>

              <div class="flex items-center justify-between">
                <span class="bg-gradient-to-r from-[#2A8AD4]/20 to-[#4FAEE8]/20 text-[#4FAEE8] px-3 py-1.5 rounded-lg text-xs font-semibold">
                  {{ favorite.placeType }}
                </span>

                <div class="flex items-center bg-[#2A2F3A]/50 rounded-lg px-3 py-1.5 gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#F4B740]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
                  </svg>
                  <span class="text-sm text-[#E2E8F0] font-semibold">{{ favorite.placeRating }}</span>
                </div>
              </div>

              <p class="text-xs text-[#8B9AB2] flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {{ formatDate(favorite.createdAt) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
</style>