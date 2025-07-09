<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { usePlaceManagement } from '@/features/admin/hooks/use-place-management';
import { logInfo, logError } from '@/utils/logger';

const router = useRouter();

const {
  places,
  isLoading,
  error,
  loadPlaces,
  deletePlace,
  totalPlaces,
  activePlaces,
  predefinedPlaces,
  customPlaces
} = usePlaceManagement();

const searchTerm = ref('');
const showDeleteModal = ref(false);
const placeToDelete = ref(null);
const deletingId = ref(null);

const filteredPlaces = computed(() => {
  if (!searchTerm.value) return places.value;

  const term = searchTerm.value.toLowerCase();
  return places.value.filter(place =>
      place.nombre?.toLowerCase().includes(term) ||
      place.vista_previa?.descripcion_corta?.toLowerCase().includes(term)
  );
});

const openDeleteModal = (place) => {
  if (place.isPredefined) {
    logInfo('Intento de eliminar lugar predefinido bloqueado');
    return;
  }

  placeToDelete.value = place;
  showDeleteModal.value = true;
  logInfo(`Modal de eliminación abierto para: ${place.nombre}`);
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  placeToDelete.value = null;
};

const confirmDelete = async () => {
  if (!placeToDelete.value) return;

  deletingId.value = placeToDelete.value.id;

  try {
    await deletePlace(placeToDelete.value.id);
    logInfo(`Lugar eliminado: ${placeToDelete.value.nombre}`);
    closeDeleteModal();
  } catch (err) {
    logError(`Error al eliminar lugar: ${err.message}`);
  } finally {
    deletingId.value = null;
  }
};

const navigateToAddPlace = () => {
  router.push({ name: 'AdminAddPlace' });
};

onMounted(async () => {
  logInfo('Vista de administrador de lugares cargada');
  await loadPlaces();
});
</script>

<template>
  <div class="min-h-screen bg-[#0D1119]">
    <!-- Header -->
    <div class="bg-gradient-to-br from-[#1C1F26] to-[#141822] border-b border-[#3A3E4D]/30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-[#E2E8F0]">Destinos Turísticos</h1>
            <p class="mt-1 text-sm text-[#A8BBCF]">
              Total: {{ totalPlaces }} | Sistema: {{ predefinedPlaces.length }} | Personalizados: {{ customPlaces.length }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <!-- Buscador -->
            <div class="relative w-full sm:w-96">
              <input
                  v-model="searchTerm"
                  type="text"
                  placeholder="Buscar destinos..."
                  class="w-full pl-10 pr-4 py-2 bg-[#1A202F] border border-[#3A3E4D]/50 rounded-lg text-[#E2E8F0] placeholder-[#6A7280] focus:ring-2 focus:ring-[#7F63A0] focus:border-transparent"
              >
              <svg
                  class="absolute left-3 top-2.5 h-5 w-5 text-[#6A7280]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <!-- Botón Agregar Destino -->
            <button
                @click="navigateToAddPlace"
                class="px-4 py-2 bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] text-white rounded-lg hover:from-[#6E4681] hover:to-[#3A9AE4] focus:outline-none focus:ring-2 focus:ring-[#7F63A0] focus:ring-offset-2 focus:ring-offset-[#141822] transition-all duration-200 flex items-center justify-center gap-2 font-medium whitespace-nowrap"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Agregar Destino
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Contenido Principal -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="isLoading && !places.length" class="flex justify-center items-center h-64">
        <div class="animate-spin h-12 w-12 border-4 border-[#7F63A0] border-t-transparent rounded-full"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-900/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Empty State -->
      <div v-else-if="!filteredPlaces.length" class="text-center py-12">
        <svg
            class="mx-auto h-12 w-12 text-[#6A7280]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-[#E2E8F0]">No se encontraron destinos</h3>
        <p class="mt-1 text-sm text-[#6A7280]">
          {{ searchTerm ? 'Intenta con otros términos de búsqueda' : 'Comienza agregando tu primer destino turístico' }}
        </p>
        <button
            v-if="!searchTerm"
            @click="navigateToAddPlace"
            class="mt-4 px-4 py-2 bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] text-white rounded-lg hover:from-[#6E4681] hover:to-[#3A9AE4] focus:outline-none focus:ring-2 focus:ring-[#7F63A0] focus:ring-offset-2 focus:ring-offset-[#141822] transition-all duration-200 inline-flex items-center gap-2"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Agregar Primer Destino
        </button>
      </div>

      <!-- Grid de Tarjetas -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
            v-for="place in filteredPlaces"
            :key="place.id"
            class="bg-gradient-to-br from-[#1C1F26] to-[#141822] rounded-lg overflow-hidden border border-[#3A3E4D]/30 hover:border-[#5E3B71]/40 transition-all duration-300"
        >
          <!-- Imagen -->
          <div class="aspect-w-16 aspect-h-9 bg-[#0D1119] relative">
            <img
                :src="place.vista_previa?.imagen_principal || '/placeholder.jpg'"
                :alt="place.nombre"
                class="w-full h-48 object-cover"
                @error="(e) => e.target.src = '/placeholder.jpg'"
            >
            <!-- Badge Predefinido -->
            <div v-if="place.isPredefined" class="absolute top-2 right-2">
              <span class="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-[#5E3B71] to-[#2A8AD4] text-white rounded-full">
                Sistema
              </span>
            </div>
          </div>

          <!-- Contenido -->
          <div class="p-4">
            <div class="flex justify-between items-start mb-2">
              <h3 class="text-lg font-semibold text-[#E2E8F0] line-clamp-1">
                {{ place.nombre }}
              </h3>
              <span
                  v-if="!place.activo"
                  class="px-2 py-1 text-xs bg-[#1A202F] text-[#6A7280] rounded-full border border-[#3A3E4D]/30"
              >
                Inactivo
              </span>
            </div>

            <p class="text-sm text-[#A8BBCF] line-clamp-2 mb-3">
              {{ place.vista_previa?.descripcion_corta || 'Sin descripción' }}
            </p>

            <!-- Categorías -->
            <div class="flex flex-wrap gap-1 mb-4">
              <span
                  v-for="categoria in place.vista_previa?.categorias?.slice(0, 3)"
                  :key="categoria"
                  class="px-2 py-1 text-xs bg-gradient-to-r from-[#5E3B71]/20 to-[#2A8AD4]/20 text-[#C7B8E0] rounded-full border border-[#7F63A0]/20"
              >
                {{ categoria }}
              </span>
              <span
                  v-if="place.vista_previa?.categorias?.length > 3"
                  class="px-2 py-1 text-xs bg-[#1A202F] text-[#6A7280] rounded-full border border-[#3A3E4D]/30"
              >
                +{{ place.vista_previa.categorias.length - 3 }}
              </span>
            </div>

            <!-- Información adicional -->
            <div class="flex items-center justify-between text-sm text-[#6A7280] mb-4">
              <span class="flex items-center gap-1">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                {{ place.visitas || 0 }} visitas
              </span>
              <span>ID: {{ place.id }}</span>
            </div>

            <!-- Botón de eliminar -->
            <button
                v-if="!place.isPredefined"
                @click="openDeleteModal(place)"
                :disabled="deletingId === place.id"
                class="w-full py-2 px-4 bg-gradient-to-r from-red-600/80 to-red-700/80 text-white rounded-lg hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[#141822] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg
                  v-if="deletingId === place.id"
                  class="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <svg
                  v-else
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>{{ deletingId === place.id ? 'Eliminando...' : 'Eliminar' }}</span>
            </button>

            <!-- Mensaje para lugares predefinidos -->
            <div v-else class="w-full py-2 px-4 bg-gradient-to-r from-[#5E3B71]/10 to-[#2A8AD4]/10 text-[#C7B8E0] rounded-lg text-center text-sm font-medium border border-[#7F63A0]/20">
              Destino del sistema - No eliminable
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Confirmación -->
    <div
        v-if="showDeleteModal"
        class="fixed inset-0 bg-black/70 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center px-4"
    >
      <div class="bg-gradient-to-br from-[#1C1F26] to-[#141822] rounded-lg shadow-xl max-w-md w-full border border-[#3A3E4D]/30">
        <div class="p-6">
          <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-900/20 rounded-full mb-4 border border-red-500/30">
            <svg class="h-6 w-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <h3 class="text-lg font-medium text-[#E2E8F0] text-center mb-2">
            Eliminar Destino
          </h3>

          <p class="text-sm text-[#A8BBCF] text-center mb-6">
            ¿Estás seguro de que deseas eliminar <span class="font-semibold text-[#E2E8F0]">{{ placeToDelete?.nombre }}</span>?
            Esta acción no se puede deshacer.
          </p>

          <div class="flex gap-3">
            <button
                @click="closeDeleteModal"
                class="flex-1 py-2 px-4 bg-[#1A202F] text-[#E2E8F0] rounded-lg hover:bg-[#242938] focus:outline-none focus:ring-2 focus:ring-[#7F63A0] focus:ring-offset-2 focus:ring-offset-[#141822] transition-colors duration-200 border border-[#3A3E4D]/30"
            >
              Cancelar
            </button>
            <button
                @click="confirmDelete"
                :disabled="deletingId === placeToDelete?.id"
                class="flex-1 py-2 px-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[#141822] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg
                  v-if="deletingId === placeToDelete?.id"
                  class="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ deletingId === placeToDelete?.id ? 'Eliminando...' : 'Sí, eliminar' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-1 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.line-clamp-2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.aspect-w-16 {
  position: relative;
  padding-bottom: calc(9 / 16 * 100%);
}

.aspect-w-16 > img {
  position: absolute;
  height: 100%;
  width: 100%;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}
</style>