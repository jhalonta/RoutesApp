import { ref, onMounted } from 'vue';
//import { userService } from '@/features/explorer/services/user-service';
import { logInfo, logError } from '@/utils/logger';

export function useUser() {
    const currentUser = ref({
        displayName: 'Usuario'
    });

    const loading = ref(false);

    onMounted(async () => {
        await getCurrentUser();
    });

    const getCurrentUser = async () => {
        try {
            loading.value = true;
            const userData = await userService.getCurrentUser();
            if (userData) {
                currentUser.value = userData;
                logInfo('Datos de usuario cargados');
            }
        } catch (error) {
            logError('Error al cargar datos de usuario: ' + error.message);
        } finally {
            loading.value = false;
        }
    };

    return {
        currentUser,
        loading,
        getCurrentUser
    };
}
