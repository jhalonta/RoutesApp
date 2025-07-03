import { ref, computed, onMounted } from 'vue';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import { logInfo, logDebug } from '@/utils/logger';

const TRAVEL_STYLES = {
    adventure: {
        id: 'adventure',
        name: 'Aventurero',
        icon: '🏔️',
        color: '#FF6B6B',
        gradient: 'from-orange-500 to-red-600',
        priority: 1,
        keywords: ['aventura', 'exploración', 'adrenalina', 'naturaleza'],
        relatedCategories: ['aventura', 'naturaleza', 'trekking']
    },
    cultural: {
        id: 'cultural',
        name: 'Cultural',
        icon: '🏛️',
        color: '#4ECDC4',
        gradient: 'from-purple-500 to-indigo-600',
        priority: 2,
        keywords: ['museos', 'historia', 'arte', 'patrimonio'],
        relatedCategories: ['cultural', 'historia']
    },
    relax: {
        id: 'relax',
        name: 'Relajado',
        icon: '🧘',
        color: '#A8E6CF',
        gradient: 'from-cyan-500 to-blue-600',
        priority: 3,
        keywords: ['descanso', 'spa', 'tranquilidad', 'familia'],
        relatedCategories: ['relax', 'familiar']
    }
};

const CATEGORY_MAPPING = {
    'aventura': 'adventure',
    'naturaleza': 'adventure',
    'trekking': 'adventure',
    'cultural': 'cultural',
    'historia': 'cultural',
    'relax': 'relax',
    'familiar': 'relax'
};

const COMBINATION_STRATEGIES = [
    {
        id: 'explorer',
        name: 'Explorador Completo',
        description: 'Aventura y cultura en perfecta armonía',
        matches: ['adventure', 'cultural'],
        minMatch: 2,
        icon: '🗺️',
        priority: 1
    },
    {
        id: 'wellness_seeker',
        name: 'Buscador de Bienestar',
        description: 'Relax con toques de aventura',
        matches: ['relax', 'adventure'],
        minMatch: 2,
        icon: '💆',
        priority: 2
    },
    {
        id: 'complete_traveler',
        name: 'Viajero 360°',
        description: 'Experiencias completas sin límites',
        matches: ['adventure', 'cultural', 'relax'],
        minMatch: 3,
        icon: '🌍',
        priority: 3
    }
];

class TravelStyleManager {
    constructor(preferences = []) {
        this.rawPreferences = preferences;
        this.mappedStyles = this.mapCategoriesToStyles();
        this.dominantStyle = this.calculateDominantStyle();
    }

    mapCategoriesToStyles() {
        const styleCount = {};

        this.rawPreferences.forEach(category => {
            const mappedStyle = CATEGORY_MAPPING[category];
            if (mappedStyle) {
                styleCount[mappedStyle] = (styleCount[mappedStyle] || 0) + 1;
            }
        });

        return styleCount;
    }

    calculateDominantStyle() {
        const styles = Object.entries(this.mappedStyles);
        if (styles.length === 0) return null;

        return styles.reduce((prev, current) =>
            current[1] > prev[1] ? current : prev
        )[0];
    }

    getActiveStyles() {
        return Object.keys(this.mappedStyles);
    }

    getBestCombination() {
        const activeStyles = this.getActiveStyles();

        if (activeStyles.length === 0) return null;

        if (activeStyles.length === 1) {
            return {
                type: 'single',
                style: TRAVEL_STYLES[activeStyles[0]]
            };
        }

        let bestStrategy = null;
        let bestScore = 0;

        for (const strategy of COMBINATION_STRATEGIES) {
            const matchCount = activeStyles.filter(
                style => strategy.matches.includes(style)
            ).length;

            if (matchCount >= strategy.minMatch) {
                const score = matchCount / strategy.matches.length;
                if (score > bestScore) {
                    bestStrategy = strategy;
                    bestScore = score;
                }
            }
        }

        if (bestStrategy) {
            return {
                type: 'combination',
                strategy: bestStrategy,
                matchPercentage: Math.round(bestScore * 100)
            };
        }

        const primaryStyle = TRAVEL_STYLES[this.dominantStyle];

        return {
            type: 'mixed',
            primaryStyle,
            totalStyles: activeStyles.length
        };
    }

    getDetailedDescription() {
        const combination = this.getBestCombination();

        if (!combination) return 'Configura tus preferencias de viaje';

        switch (combination.type) {
            case 'single':
                return `Estilo ${combination.style.name}: ${combination.style.keywords.join(', ')}`;

            case 'combination':
                return combination.strategy.description;

            case 'mixed':
                const styles = this.getActiveStyles().map(s => TRAVEL_STYLES[s].name);
                return `Combinación única: ${styles.join(' + ')}`;

            default:
                return 'Estilo personalizado';
        }
    }

    getCategoryBreakdown() {
        const breakdown = {};

        Object.entries(TRAVEL_STYLES).forEach(([styleId, style]) => {
            const relatedCount = this.rawPreferences.filter(
                pref => style.relatedCategories.includes(pref)
            ).length;

            if (relatedCount > 0) {
                breakdown[styleId] = {
                    name: style.name,
                    count: relatedCount,
                    total: style.relatedCategories.length,
                    percentage: Math.round((relatedCount / style.relatedCategories.length) * 100)
                };
            }
        });

        return breakdown;
    }
}

export function useTravelStyle() {
    const store = usePreferencesStore();
    const showModal = ref(false);
    const isReady = ref(false);
    const styleManager = ref(null);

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

    const styleDescription = computed(() => {
        return styleManager.value?.getDetailedDescription() || 'Configura tus preferencias';
    });

    const styleBadge = computed(() => {
        const activeStyles = styleManager.value?.getActiveStyles() || [];
        if (activeStyles.length <= 1) return null;

        const combination = styleManager.value?.getBestCombination();
        if (combination?.type === 'combination') {
            return `${combination.matchPercentage}% match`;
        }

        return `${activeStyles.length} estilos`;
    });

    const styleColor = computed(() => {
        if (!styleManager.value) return '#ccc';

        const combination = styleManager.value.getBestCombination();
        if (!combination) return '#ccc';

        switch (combination.type) {
            case 'single':
                return combination.style.color;
            case 'combination':
                const firstMatch = styleManager.value.getActiveStyles()
                    .find(style => combination.strategy.matches.includes(style));
                return TRAVEL_STYLES[firstMatch]?.color || '#ccc';
            case 'mixed':
                return combination.primaryStyle.color;
            default:
                return '#ccc';
        }
    });

    const styleGradient = computed(() => {
        if (!styleManager.value) return 'from-gray-500 to-gray-600';

        const combination = styleManager.value.getBestCombination();
        if (!combination) return 'from-gray-500 to-gray-600';

        switch (combination.type) {
            case 'single':
                return combination.style.gradient;
            case 'combination':
                const firstMatch = styleManager.value.getActiveStyles()
                    .find(style => combination.strategy.matches.includes(style));
                return TRAVEL_STYLES[firstMatch]?.gradient || 'from-gray-500 to-gray-600';
            case 'mixed':
                return combination.primaryStyle.gradient;
            default:
                return 'from-gray-500 to-gray-600';
        }
    });

    const hasPreferences = computed(() => {
        return (store.preferences?.categories || []).length > 0;
    });

    const categoryBreakdown = computed(() => {
        return styleManager.value?.getCategoryBreakdown() || {};
    });

    const init = async () => {
        try {
            await store.initializePreferences();

            const categories = store.preferences?.categories || [];
            styleManager.value = new TravelStyleManager(categories);

            isReady.value = true;

            if (!hasPreferences.value) {
                setTimeout(() => showModal.value = true, 2000);
            }

            logDebug('TravelStyle inicializado con categorías: ' + categories.join(', '));
        } catch (error) {
            logInfo('Error inicializando preferencias: ' + error.message);
            isReady.value = true;
        }
    };

    const save = async (preferences) => {
        logInfo('Guardando preferencias de estilo de viaje');
        try {
            await store.savePreferences(preferences);

            styleManager.value = new TravelStyleManager(preferences.categories || []);

            showModal.value = false;
            logDebug('Nuevas categorías guardadas: ' + preferences.categories.join(', '));
            return true;
        } catch (error) {
            logInfo('Error guardando preferencias: ' + error.message);
            return false;
        }
    };

    const refreshStyle = () => {
        const categories = store.preferences?.categories || [];
        styleManager.value = new TravelStyleManager(categories);
        logDebug('Estilo de viaje actualizado');
    };

    const getAvailableStyles = () => {
        return Object.values(TRAVEL_STYLES).map(style => ({
            ...style,
            selected: store.preferences?.categories?.some(
                cat => style.relatedCategories.includes(cat)
            ) || false
        }));
    };

    onMounted(init);

    return {
        showModal,
        isReady,
        styleTitle,
        styleIcon,
        styleDescription,
        styleBadge,
        styleColor,
        styleGradient,
        hasPreferences,
        categoryBreakdown,
        openModal: () => showModal.value = true,
        closeModal: () => showModal.value = false,
        save,
        refreshStyle,
        getAvailableStyles,
        TRAVEL_STYLES,
        COMBINATION_STRATEGIES
    };
}