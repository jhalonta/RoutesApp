import { auth } from '@/services/firebase-config';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    signOut
} from 'firebase/auth';
import { logInfo, logError } from '@/utils/logger';

export const loginWithEmail = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        logInfo('Usuario ha iniciado sesión correctamente');
        return { success: true, user: userCredential.user };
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

        logInfo('Usuario registrado correctamente');
        return { success: true, user: userCredential.user };
    } catch (error) {
        logError('Error en registro: ' + error.message);
        return { success: false, error };
    }
};

export const logout = async () => {
    try {
        await signOut(auth);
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