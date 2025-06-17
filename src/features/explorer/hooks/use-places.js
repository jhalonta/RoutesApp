import { ref, onMounted } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { logInfo, logError, logDebug } from '@/utils/logger';

export function usePlaces() {
    const recommendedPlaces = ref([]);
    const categoryPlaces = ref([]);
    const loading = ref(false);
    const error = ref(null);
    const availableCategories = ref([]);

    const fetchRecommendedPlaces = async () => {
        if (recommendedPlaces.value.length > 0) return recommendedPlaces.value;

        try {
            loading.value = true;
            error.value = null;

            logDebug('Obteniendo lugares recomendados...');
            const data = await placesService.getRecommendedPlaces();

            recommendedPlaces.value = data || [];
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

    onMounted(() => {
        loadAvailableCategories();
        fetchRecommendedPlaces().catch(err => {
            logError(`Error en la carga inicial de lugares: ${err.message}`);
        });
    });

    return {
        recommendedPlaces,
        categoryPlaces,
        loading,
        error,
        availableCategories,
        fetchRecommendedPlaces,
        fetchPlacesByCategory,
        fetchPlaceDetails
    };
}