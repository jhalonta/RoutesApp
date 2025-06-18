import {doc, setDoc, getDoc, onSnapshot, serverTimestamp
} from 'firebase/firestore';
import { db } from '@/services/firebase-config';
import authStorage from '@/storage/auth-storage';
import preferencesStorage from '../storage/preferences-storage';
import { logInfo, logError, logDebug } from '@/utils/logger';

const COLLECTION_NAME = 'userPreferences';

class PreferencesService {
    constructor() {
        this.listeners = new Map();
    }

    async getUserId() {
        const authData = await authStorage.getAuthData();

        if (!authData || !authData.userId) {
            throw new Error('Usuario no autenticado');
        }

        return authData.userId;
    }

    async savePreferences(preferences) {
        const userId = await this.getUserId();

        // Guardar inmediatamente en local
        const localData = {
            ...preferences,
            updatedAt: new Date().toISOString()
        };

        preferencesStorage.setPreferences(userId, localData);

        // Guardar en Firebase sin bloquear
        const firestoreData = {
            ...preferences,
            updatedAt: serverTimestamp()
        };

        const docRef = doc(db, COLLECTION_NAME, userId);
        setDoc(docRef, firestoreData, { merge: true })
            .then(() => logInfo('Preferencias sincronizadas con Firebase'))
            .catch(error => logError('Error sincronizando con Firebase: ' + error.message));

        return localData;
    }

    async getPreferences() {
        const userId = await this.getUserId();

        // Siempre obtener primero del local storage
        const localData = preferencesStorage.getPreferences(userId);

        if (localData) {
            logDebug('Preferencias obtenidas del storage local');

            // Intentar sincronizar con Firebase en segundo plano
            this.syncFromFirebase(userId);

            return localData;
        }

        // Si no hay datos locales, intentar obtener de Firebase
        try {
            const docRef = doc(db, COLLECTION_NAME, userId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                preferencesStorage.setPreferences(userId, data);
                logInfo('Preferencias obtenidas de Firebase');
                return data;
            }
        } catch (error) {
            logError('Error obteniendo de Firebase: ' + error.message);
        }

        return null;
    }

    async syncFromFirebase(userId) {
        try {
            const docRef = doc(db, COLLECTION_NAME, userId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const firebaseData = docSnap.data();
                const localData = preferencesStorage.getPreferences(userId);

                // Comparar timestamps y actualizar si Firebase es más reciente
                if (!localData ||
                    !localData.updatedAt ||
                    new Date(firebaseData.updatedAt?.toDate()) > new Date(localData.updatedAt)) {

                    preferencesStorage.setPreferences(userId, firebaseData);
                    logDebug('Storage local actualizado desde Firebase');
                }
            }
        } catch (error) {
            logError('Error sincronizando desde Firebase: ' + error.message);
        }
    }

    async subscribeToPreferences(callback) {
        const userId = await this.getUserId();
        const docRef = doc(db, COLLECTION_NAME, userId);
        const listenerId = Date.now().toString();

        const unsubscribe = onSnapshot(
            docRef,
            (doc) => {
                if (doc.exists()) {
                    const data = doc.data();

                    // Actualizar storage local
                    preferencesStorage.setPreferences(userId, data);

                    // Notificar al callback
                    callback(data, null);

                    logDebug('Preferencias actualizadas en tiempo real');
                } else {
                    // Verificar si hay datos locales
                    const localData = preferencesStorage.getPreferences(userId);
                    if (localData) {
                        callback(localData, null);
                    } else {
                        callback(null, null);
                    }
                }
            },
            (error) => {
                logError('Error en listener: ' + error.message);

                // En caso de error, usar datos locales
                const localData = preferencesStorage.getPreferences(userId);
                if (localData) {
                    callback(localData, null);
                } else {
                    callback(null, error);
                }
            }
        );

        this.listeners.set(listenerId, unsubscribe);
        logInfo('Suscripción a cambios activada');

        return listenerId;
    }

    unsubscribeFromPreferences(listenerId) {
        const unsubscribeFn = this.listeners.get(listenerId);
        if (unsubscribeFn) {
            unsubscribeFn();
            this.listeners.delete(listenerId);
            logInfo('Suscripción desactivada');
        }
    }

    async clearUserData() {
        const userId = await this.getUserId();
        preferencesStorage.removePreferences(userId);
        logInfo('Preferencias del usuario limpiadas');
    }

    unsubscribeAll() {
        this.listeners.forEach(unsubscribe => unsubscribe());
        this.listeners.clear();
        logInfo('Todas las suscripciones desactivadas');
    }
}

export default new PreferencesService();