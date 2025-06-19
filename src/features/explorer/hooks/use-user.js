import { ref, computed, onMounted } from 'vue';
import { useAuth } from '@/hooks/use-auth';
import { logInfo, logError } from '@/utils/logger';

export function useUser() {
    const { logout: authLogout, loading: authLoading, getStoredUserData } = useAuth();
    const userData = ref(null);
    const loading = ref(false);
    const error = ref(null);

    const currentUser = computed(() => userData.value);

    const loadUserData = async () => {
        loading.value = true;
        error.value = null;

        try {
            const storedData = await getStoredUserData();
            if (storedData) {
                userData.value = storedData;
                logInfo('Datos de usuario cargados correctamente');
            }
        } catch (err) {
            error.value = 'Error al cargar los datos del usuario';
            logError('Error cargando datos de usuario: ' + err.message);
        } finally {
            loading.value = false;
        }
    };

    const logout = async () => {
        await authLogout();
        userData.value = null;
    };

    const updateUserData = async (updates) => {
        try {
            const authStorage = (await import('@/storage/auth-storage')).default;
            const updatedData = await authStorage.updateUserData(updates);
            if (updatedData) {
                userData.value = updatedData;
                logInfo('Datos de usuario actualizados');
            }
            return updatedData;
        } catch (err) {
            error.value = 'Error al actualizar datos del usuario';
            logError('Error actualizando datos de usuario: ' + err.message);
            return null;
        }
    };

    onMounted(() => {
        loadUserData();
    });

    return {
        currentUser,
        loading: computed(() => loading.value || authLoading.value),
        error,
        loadUserData,
        updateUserData,
        logout
    };
}