import { auth } from '@/services/firebase-config';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    signOut
} from 'firebase/auth';
import { logInfo, logError } from '@/utils/logger';
import authStorage from '@/storage/auth-storage';

const ADMIN_EMAIL = 'admin@gmail.com';

export const loginWithEmail = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const token = await userCredential.user.getIdToken();

        const isAdmin = email === ADMIN_EMAIL;

        const userData = {
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            name: userCredential.user.displayName || '',
            isAdmin: isAdmin
        };

        await authStorage.saveAuthData(token, userCredential.user.uid);
        await authStorage.saveUserData(userData);

        logInfo('Usuario ha iniciado sesión correctamente');
        return { success: true, user: userCredential.user, isAdmin };
    } catch (error) {
        logError('Error en inicio de sesión: ' + error.message);
        return { success: false, error };
    }
};

export const registerWithEmail = async (nombre, email, password) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        await updateProfile(userCredential.user, {
            displayName: nombre
        });

        const token = await userCredential.user.getIdToken();

        const isAdmin = email === ADMIN_EMAIL;

        const userData = {
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            name: nombre,
            isAdmin: isAdmin
        };

        await authStorage.saveAuthData(token, userCredential.user.uid);
        await authStorage.saveUserData(userData);

        logInfo('Usuario registrado correctamente');
        return { success: true, user: userCredential.user, isAdmin };
    } catch (error) {
        logError('Error en registro: ' + error.message);
        return { success: false, error };
    }
};

export const logout = async () => {
    try {
        await signOut(auth);
        await authStorage.clearAuthData();
        logInfo('Usuario ha cerrado sesión correctamente');
        return { success: true };
    } catch (error) {
        logError('Error al cerrar sesión: ' + error.message);
        return { success: false, error };
    }
};

export const getAuthErrorMessage = (error) => {
    if (!error || !error.code) return 'Error desconocido';

    switch (error.code) {
        case 'auth/invalid-credential':
            return 'Email o contraseña incorrectos';
        case 'auth/too-many-requests':
            return 'Demasiados intentos fallidos. Inténtelo más tarde';
        case 'auth/email-already-in-use':
            return 'Este correo electrónico ya está registrado';
        case 'auth/invalid-email':
            return 'Correo electrónico inválido';
        case 'auth/weak-password':
            return 'La contraseña es demasiado débil';
        default:
            return 'Error al procesar la solicitud. Por favor intente nuevamente';
    }
};

export const getStoredAuthData = async () => {
    return await authStorage.getAuthData();
};

export const getStoredUserData = async () => {
    return await authStorage.getUserData();
};

export const refreshToken = async () => {
    try {
        if (auth.currentUser) {
            const token = await auth.currentUser.getIdToken(true);
            await authStorage.saveAuthData(token, auth.currentUser.uid);
            logInfo('Token renovado exitosamente');
            return { success: true, token };
        }
        return { success: false, error: 'No hay usuario autenticado' };
    } catch (error) {
        logError('Error renovando token: ' + error.message);
        return { success: false, error };
    }
};