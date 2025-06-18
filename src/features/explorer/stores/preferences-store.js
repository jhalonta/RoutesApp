import { defineStore } from 'pinia';
import preferencesService from '../services/preferences-service';
import authStorage from '@/storage/auth-storage';
import { logInfo, logError, logDebug } from '@/utils/logger';

export const usePreferencesStore = defineStore('preferences', {
    state: () => ({
        preferences: {
            categories: [],
            duration: '',
            difficulty: '',
            travelWith: '',
            budget: '',
            activities: []
        },
        isLoading: false,
        isSaving: false,
        error: null,
        lastSync: null,
        listenerId: null
    }),

    getters: {
        hasPreferences: (state) => {
            return state.preferences.categories.length > 0 ||
                state.preferences.duration !== '' ||
                state.preferences.difficulty !== '';
        },

        isValid: (state) => {
            return state.preferences.categories.length > 0 &&
                state.preferences.duration &&
                state.preferences.difficulty &&
                state.preferences.travelWith &&
                state.preferences.budget;
        }
    },

    actions: {
        async initializePreferences() {
            const authData = await authStorage.getAuthData();

            if (!authData || !authData.userId) {
                logError('Usuario no autenticado');
                return;
            }

            await this.loadPreferences();
            this.subscribeToUpdates();
        },

        async loadPreferences() {
            const authData = await authStorage.getAuthData();

            if (!authData || !authData.userId) {
                return;
            }

            this.isLoading = true;
            this.error = null;

            try {
                const data = await preferencesService.getPreferences();
                if (data) {
                    this.preferences = {
                        categories: data.categories || [],
                        duration: data.duration || '',
                        difficulty: data.difficulty || '',
                        travelWith: data.travelWith || '',
                        budget: data.budget || '',
                        activities: data.activities || []
                    };
                    this.lastSync = new Date().toISOString();
                    logInfo('Preferencias cargadas');
                }
            } catch (error) {
                this.error = error.message;
                logError('Error cargando preferencias: ' + error.message);
            } finally {
                this.isLoading = false;
            }
        },

        async savePreferences(newPreferences) {
            const authData = await authStorage.getAuthData();

            if (!authData || !authData.userId) {
                throw new Error('Usuario no autenticado');
            }

            this.isSaving = true;
            this.error = null;

            try {
                const savedData = await preferencesService.savePreferences(newPreferences);
                this.preferences = newPreferences;
                this.lastSync = new Date().toISOString();
                logInfo('Preferencias guardadas');
                return savedData;
            } catch (error) {
                this.error = error.message;
                logError('Error guardando preferencias: ' + error.message);
                throw error;
            } finally {
                this.isSaving = false;
            }
        },

        async subscribeToUpdates() {
            const authData = await authStorage.getAuthData();

            if (!authData || !authData.userId || this.listenerId) {
                return;
            }

            try {
                this.listenerId = await preferencesService.subscribeToPreferences((data, error) => {
                    if (error) {
                        this.error = error.message;
                        return;
                    }

                    if (data) {
                        this.preferences = {
                            categories: data.categories || [],
                            duration: data.duration || '',
                            difficulty: data.difficulty || '',
                            travelWith: data.travelWith || '',
                            budget: data.budget || '',
                            activities: data.activities || []
                        };
                        this.lastSync = new Date().toISOString();
                        logDebug('Store actualizado en tiempo real');
                    }
                });
            } catch (error) {
                this.error = error.message;
                logError('Error en suscripción: ' + error.message);
            }
        },

        unsubscribeFromUpdates() {
            if (this.listenerId) {
                preferencesService.unsubscribeFromPreferences(this.listenerId);
                this.listenerId = null;
            }
        },

        resetPreferences() {
            this.preferences = {
                categories: [],
                duration: '',
                difficulty: '',
                travelWith: '',
                budget: '',
                activities: []
            };
            this.error = null;
        },

        async clearUserData() {
            await preferencesService.clearUserData();
            this.resetPreferences();
            this.lastSync = null;
        },

        $reset() {
            this.unsubscribeFromUpdates();
            this.resetPreferences();
            this.isLoading = false;
            this.isSaving = false;
            this.error = null;
            this.lastSync = null;
            this.listenerId = null;
        }
    }
});