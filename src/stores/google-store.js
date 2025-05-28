import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { googleServices } from '@/services/google-services';
import { logInfo, logError } from '@/utils/logger';

export const useGoogleStore = defineStore('google', () => {
    const mapsLoaded = ref(false);
    const isLoading = ref(false);
    const error = ref(null);

    const isMapsReady = computed(() => mapsLoaded.value);

    const initGoogleMaps = async () => {
        if (mapsLoaded.value) return true;
        if (isLoading.value) return false;

        try {
            isLoading.value = true;
            error.value = null;

            await googleServices.loadMapsApi();
            mapsLoaded.value = true;

            logInfo('Google Maps API inicializada desde el store');
            return true;
        } catch (err) {
            error.value = err.message;
            logError('Error al inicializar Google Maps API: ' + err.message);
            return false;
        } finally {
            isLoading.value = false;
        }
    };

    return {
        mapsLoaded,
        isLoading,
        error,
        isMapsReady,
        initGoogleMaps
    };
});