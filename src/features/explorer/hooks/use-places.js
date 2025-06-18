import { ref, onMounted, onBeforeUnmount } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import LightfmService from '@/features/explorer/services/lightfm-service';
import { convertPreferencesToNumeric } from '@/features/explorer/utils/data-converter';
import { logInfo, logError, logDebug } from '@/utils/logger';
import datosData from '@/assets/json/datos.json';
import lightfmModelData from '@/assets/json/lightfm-model.json';

export function usePlaces() {
    const recommendedPlaces = ref([]);
    const categoryPlaces = ref([]);
    const loading = ref(false);
    const error = ref(null);
    const availableCategories = ref([]);

    // LightFM instance
    let lightfmService = null;
    let lightfmReady = false;

    // Inicializar LightFM
    const initLightFM = async () => {
        try {
            lightfmService = new LightfmService();
            const destinations = datosData.destinos_turisticos;

            const imported = await lightfmService.importModel(lightfmModelData);
            if (!imported) {
                logError('No se pudo importar el modelo LightFM');
                return false;
            }

            lightfmService.setDestinations(destinations);
            lightfmReady = true;
            logDebug('LightFM inicializado correctamente');
            return true;
        } catch (err) {
            logError('Error inicializando LightFM: ' + err.message);
            return false;
        }
    };

    // Obtener IDs recomendados por LightFM
    const getLightfmRecommendations = async () => {
        try {
            const preferencesStore = usePreferencesStore();

            if (!lightfmReady || !preferencesStore.isValid) {
                return [];
            }

            const numericPreferences = convertPreferencesToNumeric(preferencesStore.preferences);
            const recommendations = await lightfmService.recommend(numericPreferences, 9);

            return recommendations.map(rec => rec.id);
        } catch (err) {
            logError('Error obteniendo recomendaciones LightFM: ' + err.message);
            return [];
        }
    };

    const fetchRecommendedPlaces = async () => {
        if (recommendedPlaces.value.length > 0) return recommendedPlaces.value;

        try {
            loading.value = true;
            error.value = null;

            logDebug('Obteniendo lugares recomendados...');
            const data = await placesService.getRecommendedPlaces();

            // Obtener recomendaciones de LightFM
            const lightfmTopIds = await getLightfmRecommendations();

            if (lightfmTopIds.length > 0) {
                logDebug(`IDs recomendados por LightFM: ${lightfmTopIds.join(', ')}`);
            }

            // Agregar ranking basado en LightFM
            recommendedPlaces.value = (data || []).map(place => {
                const rankingPosition = lightfmTopIds.indexOf(place.id) + 1;
                return {
                    ...place,
                    lightfmRanking: rankingPosition > 0 ? rankingPosition : 999
                };
            });

            // Ordenar por ranking de LightFM si hay recomendaciones
            if (lightfmTopIds.length > 0) {
                recommendedPlaces.value.sort((a, b) => a.lightfmRanking - b.lightfmRanking);
            }

            logInfo(`Cargados ${recommendedPlaces.value.length} lugares recomendados`);

            return recommendedPlaces.value;
        } catch (err) {
            logError('Error al cargar lugares recomendados: ' + err.message);
            error.value = 'Error al cargar lugares recomendados';
            recommendedPlaces.value = [];
            return [];
        } finally {
            loading.value = false;
        }
    };

    const fetchPlacesByCategory = async (category) => {
        try {
            loading.value = true;
            error.value = null;

            logDebug(`Buscando lugares para categoría: ${category}`);
            const data = await placesService.getPlacesByCategory(category);

            categoryPlaces.value = data || [];
            logInfo(`Cargados ${categoryPlaces.value.length} lugares para categoría ${category}`);

            return categoryPlaces.value;
        } catch (err) {
            logError(`Error al buscar lugares para ${category}: ${err.message}`);
            error.value = `Error al cargar lugares para ${category}`;
            categoryPlaces.value = [];
            return [];
        } finally {
            loading.value = false;
        }
    };

    const fetchPlaceDetails = async (placeId) => {
        try {
            loading.value = true;
            error.value = null;

            logDebug(`Obteniendo detalles del lugar: ${placeId}`);
            const data = await placesService.getPlaceById(placeId);

            if (!data) {
                throw new Error('Lugar no encontrado');
            }

            logInfo(`Detalles cargados para: ${data.name}`);
            return data;
        } catch (err) {
            logError(`Error al cargar detalles del lugar: ${err.message}`);
            error.value = 'Error al cargar detalles del lugar';
            return null;
        } finally {
            loading.value = false;
        }
    };

    const loadAvailableCategories = () => {
        try {
            availableCategories.value = placesService.getAllCategories();
            logInfo(`Categorías disponibles: ${availableCategories.value.join(', ')}`);
        } catch (err) {
            logError(`Error al cargar categorías: ${err.message}`);
            availableCategories.value = ['cultural', 'naturaleza', 'aventura'];
        }
    };

    // Función para refrescar recomendaciones
    const refreshRecommendations = async () => {
        recommendedPlaces.value = []; // Limpiar para forzar recarga
        await fetchRecommendedPlaces();
    };

    onMounted(async () => {
        loadAvailableCategories();

        // Inicializar LightFM
        await initLightFM();

        // Cargar lugares
        fetchRecommendedPlaces().catch(err => {
            logError(`Error en la carga inicial de lugares: ${err.message}`);
        });
    });

    // Cleanup
    onBeforeUnmount(() => {
        if (lightfmService) {
            lightfmService.cleanup();
            lightfmService = null;
            lightfmReady = false;
        }
    });

    return {
        recommendedPlaces,
        categoryPlaces,
        loading,
        error,
        availableCategories,
        fetchRecommendedPlaces,
        fetchPlacesByCategory,
        fetchPlaceDetails,
        refreshRecommendations
    };
}