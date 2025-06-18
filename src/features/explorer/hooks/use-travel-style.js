import { ref, computed, onMounted } from 'vue';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import { logInfo } from '@/utils/logger';

// Configuración centralizada de estilos
const TRAVEL_STYLES = {
    adventure: {
        id: 'adventure',
        name: 'Aventurero',
        icon: '🏔️',
        color: '#FF6B6B',
        priority: 1,
        keywords: ['aventura', 'exploración', 'adrenalina']
    },
    cultural: {
        id: 'cultural',
        name: 'Cultural',
        icon: '🏛️',
        color: '#4ECDC4',
        priority: 2,
        keywords: ['museos', 'historia', 'arte']
    },
    gastronomy: {
        id: 'gastronomy',
        name: 'Gastronómico',
        icon: '🍽️',
        color: '#FFE66D',
        priority: 3,
        keywords: ['comida', 'restaurantes', 'sabores']
    },
    nature: {
        id: 'nature',
        name: 'Natural',
        icon: '🌿',
        color: '#95E1D3',
        priority: 4,
        keywords: ['naturaleza', 'paisajes', 'aire libre'],
        aliases: ['naturaleza'] // Para manejar duplicados
    },
    relax: {
        id: 'relax',
        name: 'Relax',
        icon: '🧘',
        color: '#A8E6CF',
        priority: 5,
        keywords: ['descanso', 'spa', 'tranquilidad']
    },
    family: {
        id: 'family',
        name: 'Familiar',
        icon: '👨‍👩‍👧‍👦',
        color: '#FFD3E1',
        priority: 6,
        keywords: ['familia', 'niños', 'todos'],
        aliases: ['familiar']
    },
    nightlife: {
        id: 'nightlife',
        name: 'Nocturno',
        icon: '🌃',
        color: '#C7CEEA',
        priority: 7,
        keywords: ['noche', 'bares', 'fiesta']
    }
};

// Estrategias de combinación de estilos
const COMBINATION_STRATEGIES = [
    {
        id: 'explorer',
        name: 'Explorador Intrépido',
        description: 'Aventura y naturaleza en estado puro',
        matches: ['adventure', 'nature'],
        minMatch: 2,
        icon: '🗺️',
        priority: 1
    },
    {
        id: 'culture_foodie',
        name: 'Cultura & Sabor',
        description: 'Historia y gastronomía local',
        matches: ['cultural', 'gastronomy'],
        minMatch: 2,
        icon: '🎭',
        priority: 2
    },
    {
        id: 'wellness_seeker',
        name: 'Buscador de Bienestar',
        description: 'Relax y tiempo en familia',
        matches: ['relax', 'family'],
        minMatch: 2,
        icon: '💆',
        priority: 3
    },
    {
        id: 'adventurous_culturist',
        name: 'Aventurero Cultural',
        description: 'Mezcla perfecta de acción y cultura',
        matches: ['adventure', 'cultural', 'nature'],
        minMatch: 2,
        icon: '🏺',
        priority: 4
    },
    {
        id: 'complete_traveler',
        name: 'Viajero 360°',
        description: 'Experiencias completas sin límites',
        matches: ['adventure', 'cultural', 'gastronomy', 'relax'],
        minMatch: 3,
        icon: '🌍',
        priority: 5
    },
    {
        id: 'ultimate_explorer',
        name: 'Explorador Definitivo',
        description: 'Todo tipo de experiencias',
        matches: Object.keys(TRAVEL_STYLES),
        minMatch: 5,
        icon: '🚀',
        priority: 6
    }
];

// Clase para manejar la lógica de estilos
class TravelStyleManager {
    constructor(preferences = []) {
        this.preferences = this.normalizePreferences(preferences);
    }

    // Normaliza las preferencias (maneja aliases)
    normalizePreferences(preferences) {
        return preferences.map(pref => {
            // Buscar si es un alias
            for (const [key, style] of Object.entries(TRAVEL_STYLES)) {
                if (style.aliases?.includes(pref) || key === pref) {
                    return key;
                }
            }
            return pref;
        }).filter(pref => TRAVEL_STYLES[pref]); // Solo válidos
    }

    // Obtiene el mejor estilo combinado
    getBestCombination() {
        if (!this.preferences.length) return null;

        // Una sola preferencia
        if (this.preferences.length === 1) {
            return {
                type: 'single',
                style: TRAVEL_STYLES[this.preferences[0]]
            };
        }

        // Buscar la mejor estrategia de combinación
        let bestStrategy = null;
        let bestScore = 0;

        for (const strategy of COMBINATION_STRATEGIES) {
            const matchCount = this.preferences.filter(
                pref => strategy.matches.includes(pref)
            ).length;

            const score = matchCount / strategy.matches.length; // Porcentaje de coincidencia

            if (matchCount >= strategy.minMatch && score > bestScore) {
                bestStrategy = strategy;
                bestScore = score;
            }
        }

        if (bestStrategy) {
            return {
                type: 'combination',
                strategy: bestStrategy,
                matchPercentage: Math.round(bestScore * 100)
            };
        }

        // Si no hay estrategia, usar el estilo principal
        const primaryStyle = this.preferences
            .map(pref => TRAVEL_STYLES[pref])
            .sort((a, b) => a.priority - b.priority)[0];

        return {
            type: 'mixed',
            primaryStyle,
            totalStyles: this.preferences.length
        };
    }

    // Genera descripción detallada
    getDetailedDescription() {
        const combination = this.getBestCombination();

        if (!combination) return 'Configura tus preferencias de viaje';

        switch (combination.type) {
            case 'single':
                return `Estilo ${combination.style.name}: ${combination.style.keywords.join(', ')}`;

            case 'combination':
                return combination.strategy.description;

            case 'mixed':
                const styles = this.preferences.map(p => TRAVEL_STYLES[p].name);
                return `Combinación única: ${styles.join(' + ')}`;

            default:
                return 'Estilo personalizado';
        }
    }
}

// Composable principal
export function useTravelStyle() {
    const store = usePreferencesStore();
    const showModal = ref(false);
    const isReady = ref(false);
    const styleManager = ref(null);

    // Título principal
    const styleTitle = computed(() => {
        if (!styleManager.value) return 'Sin preferencias';

        const combination = styleManager.value.getBestCombination();
        if (!combination) return 'Sin preferencias';

        switch (combination.type) {
            case 'single':
                return combination.style.name;
            case 'combination':
                return combination.strategy.name;
            case 'mixed':
                return combination.primaryStyle.name + ' +';
            default:
                return 'Personalizado';
        }
    });

    // Icono del estilo
    const styleIcon = computed(() => {
        if (!styleManager.value) return '❓';

        const combination = styleManager.value.getBestCombination();
        if (!combination) return '❓';

        switch (combination.type) {
            case 'single':
                return combination.style.icon;
            case 'combination':
                return combination.strategy.icon;
            case 'mixed':
                return combination.primaryStyle.icon;
            default:
                return '🎯';
        }
    });

    // Descripción detallada
    const styleDescription = computed(() => {
        return styleManager.value?.getDetailedDescription() || 'Configura tus preferencias';
    });

    // Badge de conteo
    const styleBadge = computed(() => {
        const count = store.preferences?.categories?.length || 0;
        if (count <= 1) return null;

        const combination = styleManager.value?.getBestCombination();
        if (combination?.type === 'combination') {
            return `${combination.matchPercentage}% match`;
        }

        return `${count} estilos`;
    });

    // Color del estilo
    const styleColor = computed(() => {
        if (!styleManager.value) return '#ccc';

        const combination = styleManager.value.getBestCombination();
        if (!combination) return '#ccc';

        switch (combination.type) {
            case 'single':
                return combination.style.color;
            case 'combination':
                // Mezclar colores de los estilos coincidentes
                const colors = store.preferences.categories
                    .filter(cat => combination.strategy.matches.includes(cat))
                    .map(cat => TRAVEL_STYLES[cat]?.color)
                    .filter(Boolean);
                return colors[0] || '#ccc'; // Por simplicidad, usar el primer color
            case 'mixed':
                return combination.primaryStyle.color;
            default:
                return '#ccc';
        }
    });

    // Estado de preferencias
    const hasPreferences = computed(() => {
        return (store.preferences?.categories || []).length > 0;
    });

    // Inicialización
    const init = async () => {
        try {
            await store.initializePreferences();

            // Crear el manager con las preferencias actuales
            const categories = store.preferences?.categories || [];
            styleManager.value = new TravelStyleManager(categories);

            isReady.value = true;

            // Auto-mostrar modal si no hay preferencias
            if (!hasPreferences.value) {
                setTimeout(() => showModal.value = true, 2000);
            }
        } catch (error) {
            console.error('Error inicializando preferencias:', error);
            isReady.value = true;
        }
    };

    // Guardar preferencias
    const save = async (preferences) => {
        logInfo('Guardando preferencias de estilo de viaje');
        try {
            await store.savePreferences(preferences);

            // Actualizar el manager
            styleManager.value = new TravelStyleManager(preferences.categories || []);

            showModal.value = false;
            return true;
        } catch (error) {
            console.error('Error guardando preferencias:', error);
            return false;
        }
    };

    // Obtener todos los estilos disponibles
    const getAvailableStyles = () => {
        return Object.values(TRAVEL_STYLES).map(style => ({
            ...style,
            selected: store.preferences?.categories?.includes(style.id) || false
        }));
    };

    onMounted(init);

    return {
        // Estado
        showModal,
        isReady,

        // Computed
        styleTitle,
        styleIcon,
        styleDescription,
        styleBadge,
        styleColor,
        hasPreferences,

        // Métodos
        openModal: () => showModal.value = true,
        closeModal: () => showModal.value = false,
        save,
        getAvailableStyles,

        // Exportar constantes para uso en componentes
        TRAVEL_STYLES,
        COMBINATION_STRATEGIES
    };
}
