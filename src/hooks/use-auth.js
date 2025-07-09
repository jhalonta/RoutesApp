import { ref } from 'vue';
import { useRouter } from 'vue-router';
import * as authService from '@/features/authentication/services/auth-service';

const ADMIN_EMAIL = 'admin@gmail.com';

export function useAuth() {
    const router = useRouter();
    const loading = ref(false);
    const errorMessage = ref('');

    const login = async (email, password) => {
        if (!email || !password) {
            errorMessage.value = 'Por favor ingrese email y contraseña';
            return false;
        }

        loading.value = true;
        errorMessage.value = '';

        try {
            const result = await authService.loginWithEmail(email, password);

            if (result.success) {
                const isAdmin = email === ADMIN_EMAIL;

                if (isAdmin) {
                    router.push('/admin/places');
                } else {
                    router.push('/home');
                }

                return true;
            } else {
                errorMessage.value = authService.getAuthErrorMessage(result.error);
                return false;
            }
        } finally {
            loading.value = false;
        }
    };

    const register = async (nombre, email, password) => {
        loading.value = true;
        errorMessage.value = '';

        try {
            const result = await authService.registerWithEmail(nombre, email, password);

            if (result.success) {
                router.push('/login');
                return true;
            } else {
                errorMessage.value = authService.getAuthErrorMessage(result.error);
                return false;
            }
        } finally {
            loading.value = false;
        }
    };

    const logout = async () => {
        loading.value = true;

        try {
            const result = await authService.logout();
            if (result.success) {
                router.push('/login');
            } else {
                errorMessage.value = 'Error al cerrar sesión';
            }
        } finally {
            loading.value = false;
        }
    };

    const getStoredAuthData = async () => {
        try {
            return await authService.getStoredAuthData();
        } catch (error) {
            errorMessage.value = 'Error al obtener datos de autenticación';
            return null;
        }
    };

    const getStoredUserData = async () => {
        try {
            return await authService.getStoredUserData();
        } catch (error) {
            errorMessage.value = 'Error al obtener datos del usuario';
            return null;
        }
    };

    const refreshToken = async () => {
        loading.value = true;
        errorMessage.value = '';

        try {
            const result = await authService.refreshToken();

            if (!result.success) {
                errorMessage.value = result.error || 'Error al renovar el token';
            }

            return result;
        } finally {
            loading.value = false;
        }
    };

    return {
        loading,
        errorMessage,
        login,
        register,
        logout,
        getStoredAuthData,
        getStoredUserData,
        refreshToken
    };
}