import { ref } from 'vue';
import { placesService } from '@/features/explorer/services/places-service';
import { logError } from '@/utils/logger';

export function usePlaces() {
    const recommendedPlaces = ref([
        {
            id: 1,
            name: 'Cataratas de Ahuashiyacu',
            type: 'catarata',
            rating: 4.7,
            reviews: 342,
            image: 'https://images.unsplash.com/photo-1564507004663-b6dfb3c824d5?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            location: 'Tarapoto',
            category: 'natural'
        },
        {
            id: 2,
            name: 'Poblado Nativo Quechua',
            type: 'cultural',
            rating: 4.5,
            reviews: 183,
            image: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            location: 'Lamas',
            category: 'cultural'
        },
        {
            id: 3,
            name: 'La Patarashca',
            type: 'restaurante',
            rating: 4.8,
            reviews: 215,
            image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            location: 'Tarapoto',
            category: 'optima'
        },
        {
            id: 4,
            name: 'Laguna Azul',
            type: 'laguna',
            rating: 4.6,
            reviews: 289,
            image: 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
            location: 'Sauce',
            category: 'natural'
        }
    ]);

    const loading = ref(false);

    const fetchRecommendedPlaces = async () => {
        try {
            loading.value = true;
            const places = await placesService.getRecommendedPlaces();
            recommendedPlaces.value = places;
        } catch (error) {
            logError('Error al obtener lugares recomendados: ' + error.message);
        } finally {
            loading.value = false;
        }
    };

    return {
        recommendedPlaces,
        loading,
        fetchRecommendedPlaces
    };
}