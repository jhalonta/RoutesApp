import { ref, computed } from 'vue';
import { favoritesService } from '@/features/explorer/services/favorites-service';
import { getStoredUserData } from '@/features/authentication/services/auth-service';
import { logInfo, logError } from '@/utils/logger';

export function useFavorites() {
    const favorites = ref(new Set());
    const loading = ref(false);
    const loadingItems = ref(new Set());
    const isAuthenticated = ref(false);
    const userData = ref(null);

    const checkAuthentication = async () => {
        try {
            const user = await getStoredUserData();
            if (user && user.uid) {
                userData.value = user;
                isAuthenticated.value = true;
                return true;
            }
            isAuthenticated.value = false;
            return false;
        } catch (error) {
            logError(`Error verificando autenticación: ${error.message}`);
            isAuthenticated.value = false;
            return false;
        }
    };

    const loadFavorites = async () => {
        const isAuth = await checkAuthentication();
        if (!isAuth) {
            logInfo('Usuario no autenticado');
            return;
        }

        loading.value = true;
        try {
            const userFavorites = await favoritesService.getUserFavorites();
            favorites.value = new Set(userFavorites.map(fav => fav.placeId));
            logInfo(`Favoritos cargados: ${favorites.value.size}`);
        } catch (error) {
            logError(`Error cargando favoritos: ${error.message}`);
        } finally {
            loading.value = false;
        }
    };

    const getUserFavorites = async () => {
        const isAuth = await checkAuthentication();
        if (!isAuth) {
            logInfo('Usuario no autenticado');
            return [];
        }

        try {
            const userFavorites = await favoritesService.getUserFavorites();
            return userFavorites;
        } catch (error) {
            logError(`Error obteniendo favoritos: ${error.message}`);
            throw error;
        }
    };

    const toggleFavorite = async (place) => {
        const isAuth = await checkAuthentication();
        if (!isAuth) {
            logInfo('Usuario no autenticado - redirigir a login');
            return { success: false, needsAuth: true };
        }

        const placeId = place.id;
        loadingItems.value.add(placeId);

        try {
            if (favorites.value.has(placeId)) {
                await favoritesService.removeFavorite(placeId);
                favorites.value.delete(placeId);
                logInfo(`Favorito eliminado: ${placeId}`);
            } else {
                await favoritesService.addFavorite(place);
                favorites.value.add(placeId);
                logInfo(`Favorito agregado: ${placeId}`);
            }
            return { success: true };
        } catch (error) {
            logError(`Error al cambiar favorito: ${error.message}`);
            return { success: false, error: error.message };
        } finally {
            loadingItems.value.delete(placeId);
        }
    };

    const isFavorite = (placeId) => {
        return favorites.value.has(placeId);
    };

    const isLoading = (placeId) => {
        return loadingItems.value.has(placeId);
    };

    return {
        favorites: computed(() => favorites.value),
        loading,
        isAuthenticated: computed(() => isAuthenticated.value),
        userData: computed(() => userData.value),
        checkAuthentication,
        loadFavorites,
        getUserFavorites,
        toggleFavorite,
        isFavorite,
        isLoading
    };
}