import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { usePreferencesStore } from '@/features/explorer/stores/preferences-store';
import { logInfo, logDebug, logError } from '@/utils/logger';
import preferencesData from '@/assets/json/preferences-data.json';

export function usePreferencesModal() {
    const preferencesStore = usePreferencesStore();
    const { preferences, isLoading, isSaving } = storeToRefs(preferencesStore);

    const { categories, durations, difficulties, travelWithOptions, budgets, activities } = preferencesData;

    const isValid = computed(() => {
        return preferences.value.categories.length > 0 &&
            preferences.value.duration &&
            preferences.value.difficulty &&
            preferences.value.travelWith &&
            preferences.value.budget;
    });

    const toggleCategory = (categoryId) => {
        const index = preferences.value.categories.indexOf(categoryId);
        if (index > -1) {
            preferences.value.categories.splice(index, 1);
        } else {
            preferences.value.categories.push(categoryId);
        }
        logDebug(`Categorías seleccionadas: ${preferences.value.categories.join(', ')}`);
    };

    const toggleActivity = (activityId) => {
        const index = preferences.value.activities.indexOf(activityId);
        if (index > -1) {
            preferences.value.activities.splice(index, 1);
        } else {
            preferences.value.activities.push(activityId);
        }
    };

    const savePreferences = async () => {
        if (!isValid.value) return null;

        try {
            const savedPreferences = await preferencesStore.savePreferences(preferences.value);
            logInfo('Preferencias guardadas exitosamente desde el modal');
            return savedPreferences;
        } catch (error) {
            logError('Error al guardar preferencias desde el modal: ' + error.message);
            throw error;
        }
    };

    const resetPreferences = () => {
        preferencesStore.resetPreferences();
        logDebug('Preferencias reiniciadas desde el modal');
    };

    // Inicializar preferencias al montar
    const initializePreferences = async () => {
        await preferencesStore.initializePreferences();
    };

    return {
        isLoading,
        isSaving,
        preferences,
        isValid,
        categories,
        durations,
        difficulties,
        travelWithOptions,
        budgets,
        activities,
        toggleCategory,
        toggleActivity,
        savePreferences,
        resetPreferences,
        initializePreferences
    };
}