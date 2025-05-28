import { ref } from 'vue';
import { logInfo, logError, logDebug } from '@/utils/logger';
import { mapService } from '@/features/explorer/services/map-service';

export function useMap() {
    const isMapLoaded = ref(false);
    const isLoading = ref(false);
    const mapInstance = ref(null);
    const error = ref(null);
    const markers = ref([]);

    const loadMap = async (elementId, options = {}) => {
        if (!elementId) {
            error.value = "Se requiere un ID de elemento para el mapa";
            return;
        }

        isLoading.value = true;
        error.value = null;

        try {
            const map = await mapService.initializeMap(elementId, options);
            mapInstance.value = map;
            isMapLoaded.value = true;
            logInfo('Mapa cargado correctamente');

            try {
                const userLocation = await mapService.getUserLocation();
                setCenter(userLocation);
                addMarker(userLocation, {
                    title: 'Tu ubicación',
                    icon: {
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 10,
                        fillColor: "#4285F4",
                        fillOpacity: 1,
                        strokeColor: "#FFFFFF",
                        strokeWeight: 2,
                    }
                });
                logInfo('Ubicación del usuario detectada y centrada en el mapa');
            } catch (locError) {
                logError('No se pudo obtener la ubicación del usuario automáticamente');
            }

            return mapInstance.value;
        } catch (err) {
            error.value = err.message;
            logError('Error al cargar el mapa: ' + err.message);
        } finally {
            isLoading.value = false;
        }
    };

    const addMarker = (position, options = {}) => {
        try {
            if (!mapInstance.value) {
                throw new Error('El mapa no ha sido inicializado');
            }

            const marker = new google.maps.Marker({
                position,
                map: mapInstance.value,
                ...options
            });

            markers.value.push(marker);
            return marker;
        } catch (err) {
            error.value = err.message;
            logError('Error al añadir marcador: ' + err.message);
        }
    };

    const calculateRoute = async (origin, destination, transportType = 'DRIVING') => {
        isLoading.value = true;
        error.value = null;

        try {
            logDebug(`Calculando ruta de ${origin} a ${destination} usando ${transportType}`);
            const routeInfo = await mapService.getRoute(origin, destination, transportType);
            return routeInfo;
        } catch (err) {
            error.value = err.message;
            logError('Error al calcular ruta: ' + err.message);
        } finally {
            isLoading.value = false;
        }
    };

    const clearMarkers = () => {
        markers.value.forEach(marker => marker.setMap(null));
        markers.value = [];
    };

    const setCenter = (position) => {
        if (mapInstance.value) {
            mapInstance.value.setCenter(position);
        }
    };

    const setZoom = (zoom) => {
        if (mapInstance.value) {
            mapInstance.value.setZoom(zoom);
        }
    };

    return {
        isMapLoaded,
        isLoading,
        error,
        mapInstance,
        markers,
        loadMap,
        addMarker,
        calculateRoute,
        clearMarkers,
        setCenter,
        setZoom
    };
}