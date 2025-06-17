<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePlaces } from '@/features/explorer/hooks/use-places';
import { logInfo, logError } from '@/utils/logger';
import PlaceHero from '@/features/explorer/components/composite/details/PlaceHero.vue';
import PlaceImageGallery from '@/features/explorer/components/composite/details/PlaceImageGallery.vue';
import PlaceTabs from '@/features/explorer/components/composite/details/PlaceTabs.vue';
import PlaceDescriptionTab from '@/features/explorer/components/composite/details/PlaceDescriptionTab.vue';
import PlaceActivitiesTab from '@/features/explorer/components/composite/details/PlaceActivitiesTab.vue';
import PlaceLocationTab from '@/features/explorer/components/composite/details/PlaceLocationTab.vue';
import PlaceReviewsTab from '@/features/explorer/components/composite/details/PlaceReviewsTab.vue';
import PlaceSidebar from '@/features/explorer/components/composite/details/PlaceSidebar.vue';
import PlaceGalleryModal from '@/features/explorer/components/composite/details/PlaceGalleryModal.vue';

const route = useRoute();
const router = useRouter();
const { fetchPlaceDetails, loading } = usePlaces();

const place = ref(null);
const activeImageIndex = ref(0);
const activeTab = ref('descripcion');
const showGalleryModal = ref(false);

const placeId = computed(() => route.params.id);

const loadPlaceDetails = async () => {
  try {
    logInfo(`Cargando detalles del lugar: ${placeId.value}`);
    const data = await fetchPlaceDetails(placeId.value);

    if (data) {
      place.value = data;
      logInfo(`Detalles cargados: ${data.name}`);
    } else {
      router.push('/404');
    }
  } catch (error) {
    logError(`Error al cargar detalles: ${error.message}`);
    router.push('/404');
  }
};

const setActiveImage = (index) => {
  activeImageIndex.value = index;
  showGalleryModal.value = true;
};

const closeGalleryModal = () => {
  showGalleryModal.value = false;
};

onMounted(() => {
  loadPlaceDetails();
});
</script>

<template>
  <div class="min-h-screen bg-[#0D1119] text-[#E2E8F0]">
    <div v-if="loading" class="flex items-center justify-center min-h-screen">
      <svg class="animate-spin h-12 w-12 text-[#2A8AD4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <div v-else-if="place" class="pb-20">
      <PlaceHero :place="place" />

      <div class="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 -mt-8 relative z-10">
        <PlaceImageGallery
            v-if="place.informacion_completa.galeria_imagenes?.length > 0"
            :images="place.informacion_completa.galeria_imagenes"
            @image-click="setActiveImage"
        />

        <PlaceTabs
            :activeTab="activeTab"
            @update:activeTab="activeTab = $event"
        />

        <div class="grid lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2">
            <div v-show="activeTab === 'descripcion'">
              <PlaceDescriptionTab :place="place" />
            </div>

            <div v-show="activeTab === 'actividades'">
              <PlaceActivitiesTab :place="place" />
            </div>

            <div v-show="activeTab === 'ubicacion'">
              <PlaceLocationTab :place="place" />
            </div>

            <div v-show="activeTab === 'comentarios'">
              <PlaceReviewsTab :place="place" />
            </div>
          </div>

          <div class="lg:sticky lg:top-20 lg:h-fit space-y-6">
            <PlaceSidebar :place="place" />
          </div>
        </div>
      </div>
    </div>

    <PlaceGalleryModal
        :show="showGalleryModal"
        :images="place?.informacion_completa?.galeria_imagenes || []"
        :activeIndex="activeImageIndex"
        @close="closeGalleryModal"
        @update:activeIndex="activeImageIndex = $event"
    />
  </div>
</template>

<style scoped>

</style>