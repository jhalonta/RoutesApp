import { ref } from 'vue';
import { useRouter } from 'vue-router';
import * as authService from '../services/auth-service';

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
                router.push('/home');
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

    return {
        loading,
        errorMessage,
        login,
        register,
        logout
    };
}