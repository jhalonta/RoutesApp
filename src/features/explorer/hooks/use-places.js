import { ref, onMounted, onBeforeUnmount } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { touristPlacesService } from '@/features/admin/services/tourist-places-service';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import LightfmService from '@/features/explorer/services/lightfm-service';
import { convertPreferencesToNumeric } from '@/features/explorer/utils/data-converter';
import { logInfo, logError, logDebug } from '@/utils/logger';
import datosData from '@/assets/json/datos.json';
import lightfmModelData from '@/assets/json/lightfm-model.json';

export function usePlaces() {
    const recommendedPlaces = ref([]);
    const loading = ref(false);
    const error = ref(null);

    let lightfmService = null;
    let lightfmReady = false;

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

    const combineJsonAndFirebasePlaces = async () => {
        const jsonPlaces = await placesService.getRecommendedPlaces() || [];
        const firebasePlaces = await touristPlacesService.getAll({ activo: true }) || [];

        const combinedMap = new Map();

        jsonPlaces.forEach(place => {
            combinedMap.set(place.id, { ...place, source: 'json' });
        });

        firebasePlaces.forEach(place => {
            if (!combinedMap.has(place.id)) {
                const formattedPlace = {
                    id: place.id,
                    name: place.nombre,
                    description: place.vista_previa?.descripcion_corta || '',
                    imageUrl: place.imagenes?.principal || '',
                    categories: place.vista_previa?.categorias || [],
                    ...place,
                    source: 'firebase'
                };
                combinedMap.set(place.id, formattedPlace);
            }
        });

        return Array.from(combinedMap.values());
    };

    const fetchRecommendedPlaces = async () => {
        if (recommendedPlaces.value.length > 0) return recommendedPlaces.value;

        try {
            loading.value = true;
            error.value = null;

            logDebug('Obteniendo lugares recomendados...');
            const combinedPlaces = await combineJsonAndFirebasePlaces();

            const lightfmTopIds = await getLightfmRecommendations();

            if (lightfmTopIds.length > 0) {
                logDebug(`IDs recomendados por LightFM: ${lightfmTopIds.join(', ')}`);
            }

            recommendedPlaces.value = combinedPlaces.map(place => {
                const rankingPosition = lightfmTopIds.indexOf(place.id) + 1;
                return {
                    ...place,
                    lightfmRanking: rankingPosition > 0 ? rankingPosition : 999
                };
            });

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

    const fetchPlaceDetails = async (placeId) => {
        try {
            loading.value = true;
            error.value = null;

            logDebug(`Obteniendo detalles del lugar: ${placeId}`);

            let data = await placesService.getPlaceById(placeId);

            if (!data) {
                const firebasePlace = await touristPlacesService.getById(placeId);
                if (firebasePlace) {
                    data = {
                        id: firebasePlace.id,
                        name: firebasePlace.nombre,
                        description: firebasePlace.vista_previa?.descripcion_corta || '',
                        imageUrl: firebasePlace.imagenes?.principal || '',
                        categories: firebasePlace.vista_previa?.categorias || [],
                        ...firebasePlace,
                        source: 'firebase'
                    };
                }
            } else {
                data.source = 'json';
            }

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

    const searchPlaces = async (query) => {
        try {
            loading.value = true;
            error.value = null;

            logDebug(`Buscando lugares: ${query}`);

            const jsonResults = await placesService.searchPlaces(query) || [];
            const firebaseResults = await touristPlacesService.search(query) || [];

            const combinedMap = new Map();

            jsonResults.forEach(place => {
                combinedMap.set(place.id, { ...place, source: 'json' });
            });

            firebaseResults.forEach(place => {
                if (!combinedMap.has(place.id)) {
                    const formattedPlace = {
                        id: place.id,
                        name: place.nombre,
                        description: place.vista_previa?.descripcion_corta || '',
                        imageUrl: place.imagenes?.principal || '',
                        categories: place.vista_previa?.categorias || [],
                        ...place,
                        source: 'firebase'
                    };
                    combinedMap.set(place.id, formattedPlace);
                }
            });

            const lightfmTopIds = await getLightfmRecommendations();

            const results = Array.from(combinedMap.values()).map(place => {
                const rankingPosition = lightfmTopIds.indexOf(place.id) + 1;
                return {
                    ...place,
                    lightfmRanking: rankingPosition > 0 ? rankingPosition : 999
                };
            });

            if (lightfmTopIds.length > 0) {
                results.sort((a, b) => {
                    if (a.lightfmRanking !== b.lightfmRanking) {
                        return a.lightfmRanking - b.lightfmRanking;
                    }
                    return 0;
                });
            }

            logInfo(`Encontrados ${results.length} lugares`);
            return results;
        } catch (err) {
            logError(`Error en búsqueda: ${err.message}`);
            error.value = 'Error al buscar lugares';
            return [];
        } finally {
            loading.value = false;
        }
    };

    const refreshRecommendations = async () => {
        recommendedPlaces.value = [];
        await fetchRecommendedPlaces();
    };

    onMounted(async () => {
        await initLightFM();
        fetchRecommendedPlaces().catch(err => {
            logError(`Error en la carga inicial de lugares: ${err.message}`);
        });
    });

    onBeforeUnmount(() => {
        if (lightfmService) {
            lightfmService.cleanup();
            lightfmService = null;
            lightfmReady = false;
        }
    });

    return {
        recommendedPlaces,
        loading,
        error,
        fetchRecommendedPlaces,
        fetchPlaceDetails,
        refreshRecommendations,
        searchPlaces
    };
}