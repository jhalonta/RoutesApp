import { ref, onMounted } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { logInfo, logError, logDebug } from '@/utils/logger';

export function usePlaces() {
    const recommendedPlaces = ref([]);
    const categoryPlaces = ref([]);
    const loading = ref(false);
    const error = ref(null);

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

    onMounted(() => {
        fetchRecommendedPlaces().catch(err => {
            logError(`Error en la carga inicial de lugares: ${err.message}`);
        });
    });

    return {
        recommendedPlaces,
        categoryPlaces,
        loading,
        error,
        fetchRecommendedPlaces,
        fetchPlacesByCategory
    };
}