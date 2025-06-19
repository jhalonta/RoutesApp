import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { logInfo, logDebug, logError } from '@/utils/logger';

export const useSearchStore = defineStore('search', () => {
    const searchQuery = ref('');
    const searchResults = ref([]);
    const isSearching = ref(false);

    const handleSearch = async () => {
        if (!searchQuery.value.trim()) {
            searchResults.value = [];
            return;
        }

        isSearching.value = true;
        logDebug(`Buscando: ${searchQuery.value}`);

        try {
            const results = await placesService.searchPlaces(searchQuery.value);
            searchResults.value = results;
            logInfo(`Encontrados ${searchResults.value.length} resultados:`);
            searchResults.value.forEach(place => {
                logInfo(`- ${place.name} (${place.type})`);
            });
        } catch (error) {
            logError(`Error en búsqueda: ${error.message}`);
            searchResults.value = [];
        } finally {
            isSearching.value = false;
        }
    };

    watch(searchQuery, async (newQuery) => {
        if (newQuery) {
            await handleSearch();
        } else {
            searchResults.value = [];
        }
    });

    const clearSearch = () => {
        searchQuery.value = '';
        searchResults.value = [];
    };

    const hasResults = computed(() => searchResults.value.length > 0);
    const isActive = computed(() => searchQuery.value.length > 0);

    return {
        searchQuery,
        searchResults,
        isSearching,
        hasResults,
        isActive,
        handleSearch,
        clearSearch
    };
});