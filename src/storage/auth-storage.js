import { logInfo, logError } from '@/utils/logger';

class AuthStorage {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyName = 'app-crypto-key';
    }

    async generateKey() {
        return await crypto.subtle.generateKey(
            {
                name: this.algorithm,
                length: 256
            },
            true,
            ['encrypt', 'decrypt']
        );
    }

    async getOrCreateKey() {
        try {
            const storedKey = localStorage.getItem(this.keyName);
            if (storedKey) {
                const keyData = JSON.parse(storedKey);
                return await crypto.subtle.importKey(
                    'jwk',
                    keyData,
                    {
                        name: this.algorithm,
                        length: 256
                    },
                    true,
                    ['encrypt', 'decrypt']
                );
            }

            const key = await this.generateKey();
            const exportedKey = await crypto.subtle.exportKey('jwk', key);
            localStorage.setItem(this.keyName, JSON.stringify(exportedKey));
            return key;
        } catch (error) {
            logError('Error manejando clave de encriptación: ' + error.message);
            throw error;
        }
    }

    async encrypt(data) {
        try {
            const key = await this.getOrCreateKey();
            const encoder = new TextEncoder();
            const encodedData = encoder.encode(JSON.stringify(data));

            const iv = crypto.getRandomValues(new Uint8Array(12));
            const encryptedData = await crypto.subtle.encrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                encodedData
            );

            return {
                iv: Array.from(iv),
                data: Array.from(new Uint8Array(encryptedData))
            };
        } catch (error) {
            logError('Error encriptando datos: ' + error.message);
            throw error;
        }
    }

    async decrypt(encryptedObject) {
        try {
            const key = await this.getOrCreateKey();
            const iv = new Uint8Array(encryptedObject.iv);
            const data = new Uint8Array(encryptedObject.data);

            const decryptedData = await crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                data
            );

            const decoder = new TextDecoder();
            return JSON.parse(decoder.decode(decryptedData));
        } catch (error) {
            logError('Error desencriptando datos: ' + error.message);
            throw error;
        }
    }

    async setItem(key, value, expirationMinutes = 60) {
        try {
            const item = {
                value: value,
                expiry: new Date().getTime() + (expirationMinutes * 60 * 1000)
            };

            const encrypted = await this.encrypt(item);
            localStorage.setItem(key, JSON.stringify(encrypted));
            logInfo(`Item guardado en caché: ${key}`);
        } catch (error) {
            logError('Error guardando en caché: ' + error.message);
            throw error;
        }
    }

    async getItem(key) {
        try {
            const itemStr = localStorage.getItem(key);

            if (!itemStr) {
                return null;
            }

            const encryptedObject = JSON.parse(itemStr);
            const item = await this.decrypt(encryptedObject);
            const now = new Date().getTime();

            if (now > item.expiry) {
                localStorage.removeItem(key);
                logInfo(`Item expirado y removido: ${key}`);
                return null;
            }

            return item.value;
        } catch (error) {
            logError('Error obteniendo de caché: ' + error.message);
            localStorage.removeItem(key);
            return null;
        }
    }

    removeItem(key) {
        localStorage.removeItem(key);
        logInfo(`Item removido de caché: ${key}`);
    }

    clear() {
        const keyToKeep = localStorage.getItem(this.keyName);
        localStorage.clear();
        if (keyToKeep) {
            localStorage.setItem(this.keyName, keyToKeep);
        }
        logInfo('Caché limpiado');
    }

    async saveAuthData(token, userId) {
        await this.setItem('auth-token', token, 60);
        await this.setItem('user-id', userId, 60);
    }

    async getAuthData() {
        const token = await this.getItem('auth-token');
        const userId = await this.getItem('user-id');

        if (token && userId) {
            return { token, userId };
        }

        return null;
    }

    async clearAuthData() {
        this.removeItem('auth-token');
        this.removeItem('user-id');
        this.removeItem('user-data');
    }

    async saveUserData(userData) {
        await this.setItem('user-data', userData, 1440);
    }

    async getUserData() {
        return await this.getItem('user-data');
    }

    async updateUserData(updates) {
        const currentData = await this.getUserData();
        if (currentData) {
            const updatedData = { ...currentData, ...updates };
            await this.saveUserData(updatedData);
            return updatedData;
        }
        return null;
    }
}

export default new AuthStorage();