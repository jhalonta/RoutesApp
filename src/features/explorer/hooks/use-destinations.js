import { ref } from 'vue';
//import { destinationsService } from '@/features/explorer/services/destinations-service';
import { logError } from '@/utils/logger';

export function useDestinations() {
    const recentDestinations = ref([
        {
            id: 101,
            name: 'Centro Comercial Real Plaza',
            distance: '3.2 km',
            time: '15 min',
            icon: 'shopping'
        },
        {
            id: 102,
            name: 'Hospital Regional',
            distance: '5.8 km',
            time: '22 min',
            icon: 'hospital'
        },
        {
            id: 103,
            name: 'Estación Central',
            distance: '1.5 km',
            time: '8 min',
            icon: 'train'
        }
    ]);

    const loading = ref(false);

    const fetchRecentDestinations = async () => {
        try {
            loading.value = true;
            const destinations = await destinationsService.getRecentDestinations();
            recentDestinations.value = destinations;
        } catch (error) {
            logError('Error al obtener destinos recientes: ' + error.message);
        } finally {
            loading.value = false;
        }
    };

    return {
        recentDestinations,
        loading,
        fetchRecentDestinations
    };
}