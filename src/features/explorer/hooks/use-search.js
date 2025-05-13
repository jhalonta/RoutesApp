import { ref } from 'vue';
import { logInfo } from '@/utils/logger';

export function useSearch() {
    const searchQuery = ref('');

    const handleSearch = () => {
        if (searchQuery.value.trim()) {
            logInfo(`Búsqueda realizada: ${searchQuery.value}`);
        }
    };

    return {
        searchQuery,
        handleSearch
    };
}
