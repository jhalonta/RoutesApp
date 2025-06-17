<script setup>
import { ref, onMounted } from 'vue';
import { useMap } from '@/features/explorer/hooks/use-map.js';
import { logInfo, logError } from '@/utils/logger.js';

const mapContainerId = 'google-map-container';
const { isMapLoaded, isLoading, mapInstance, loadMap, setZoom, setCenter } = useMap();
const loadingLocationIndicator = ref(false);

const props = defineProps({
  isLoaded: {
    type: Boolean,
    default: false
  }
});

onMounted(async () => {
  try {
    await loadMap(mapContainerId, {
      center: { lat: -6.0653, lng: -77.1670 }, // Centro en Rioja, San Martín, Perú
      zoom: 12,
      styles: [
        { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
        {
          featureType: "administrative.locality",
          elementType: "labels.text.fill",
          stylers: [{ color: "#d59563" }],
        },
        {
          featureType: "poi",
          elementType: "labels.text.fill",
          stylers: [{ color: "#d59563" }],
        },
        {
          featureType: "poi.park",
          elementType: "geometry",
          stylers: [{ color: "#263c3f" }],
        },
        {
          featureType: "poi.park",
          elementType: "labels.text.fill",
          stylers: [{ color: "#6b9a76" }],
        },
        {
          featureType: "road",
          elementType: "geometry",
          stylers: [{ color: "#38414e" }],
        },
        {
          featureType: "road",
          elementType: "geometry.stroke",
          stylers: [{ color: "#212a37" }],
        },
        {
          featureType: "road",
          elementType: "labels.text.fill",
          stylers: [{ color: "#9ca5b3" }],
        },
        {
          featureType: "road.highway",
          elementType: "geometry",
          stylers: [{ color: "#746855" }],
        },
        {
          featureType: "road.highway",
          elementType: "geometry.stroke",
          stylers: [{ color: "#1f2835" }],
        },
        {
          featureType: "road.highway",
          elementType: "labels.text.fill",
          stylers: [{ color: "#f3d19c" }],
        },
        {
          featureType: "transit",
          elementType: "geometry",
          stylers: [{ color: "#2f3948" }],
        },
        {
          featureType: "transit.station",
          elementType: "labels.text.fill",
          stylers: [{ color: "#d59563" }],
        },
        {
          featureType: "water",
          elementType: "geometry",
          stylers: [{ color: "#17263c" }],
        },
        {
          featureType: "water",
          elementType: "labels.text.fill",
          stylers: [{ color: "#515c6d" }],
        },
        {
          featureType: "water",
          elementType: "labels.text.stroke",
          stylers: [{ color: "#17263c" }],
        },
      ]
    });
    logInfo('Mapa inicializado en MapView');
  } catch (error) {
    logError(`Error al inicializar el mapa: ${error.message}`);
  }
});

const centerUserLocation = () => {
  if (mapInstance.value && navigator.geolocation) {
    loadingLocationIndicator.value = true;

    navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCenter(userLocation);
          loadingLocationIndicator.value = false;
          logInfo('Mapa centrado en ubicación del usuario');
        },
        (error) => {
          logError(`Error al obtener ubicación: ${error.message}`);
          loadingLocationIndicator.value = false;
        }
    );
  }
};
</script>

<template>
  <div class="relative bg-[#1C1F26] rounded-xl shadow-md border border-[#3A3E4D]/20 overflow-hidden h-[500px]">
    <div v-if="!isMapLoaded" class="absolute inset-0 flex items-center justify-center">
      <div class="animate-spin h-12 w-12 border-4 border-b-transparent border-[#7F63A0] rounded-full"></div>
    </div>
    <div class="h-full w-full relative">
      <div id="google-map-container" class="h-full w-full"></div>
      <div class="absolute bottom-5 left-5 flex flex-col space-y-2">
        <button @click="centerUserLocation" class="p-2 bg-[#1C1F26] rounded-full shadow-lg hover:bg-[#252A33] transition-colors">
          <div v-if="loadingLocationIndicator" class="animate-spin h-5 w-5 border-2 border-b-transparent border-[#A990D5] rounded-full"></div>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-[#A990D5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
#google-map-container {
  background-color: #0D1119;
}
</style>
