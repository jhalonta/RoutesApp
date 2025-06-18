import { logInfo, logError, logDebug } from '@/utils/logger';

class PreferencesStorage {
    constructor() {
        this.prefix = 'explorer_preferences';
    }

    generateKey(userId) {
        return `${this.prefix}_${userId}`;
    }

    setPreferences(userId, preferences) {
        try {
            const key = this.generateKey(userId);
            const data = JSON.stringify({
                ...preferences,
                lastUpdated: Date.now()
            });
            localStorage.setItem(key, data);
            logDebug(`Preferencias guardadas para usuario: ${userId}`);
            return true;
        } catch (error) {
            logError('Error guardando preferencias: ' + error.message);
            return false;
        }
    }

    getPreferences(userId) {
        try {
            const key = this.generateKey(userId);
            const data = localStorage.getItem(key);

            if (!data) {
                return null;
            }

            return JSON.parse(data);
        } catch (error) {
            logError('Error obteniendo preferencias: ' + error.message);
            return null;
        }
    }

    removePreferences(userId) {
        try {
            const key = this.generateKey(userId);
            localStorage.removeItem(key);
            logDebug(`Preferencias removidas para usuario: ${userId}`);
        } catch (error) {
            logError('Error removiendo preferencias: ' + error.message);
        }
    }

    hasPreferences(userId) {
        const key = this.generateKey(userId);
        return localStorage.getItem(key) !== null;
    }
}

export default new PreferencesStorage();