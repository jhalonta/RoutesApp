import { logInfo, logError } from '@/utils/logger';

const CACHE_NAME = 'tourist-places-cache';

class TouristPlacesStorage {
    constructor() {
        this.cacheName = CACHE_NAME;
        this.cache = null;
        this.init();
    }

    async init() {
        if ('caches' in window) {
            this.cache = await caches.open(this.cacheName);
        }
    }

    async encrypt(data) {
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(JSON.stringify(data));

        const key = await crypto.subtle.generateKey(
            { name: 'AES-GCM', length: 256 },
            true,
            ['encrypt', 'decrypt']
        );

        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            dataBuffer
        );

        const exportedKey = await crypto.subtle.exportKey('raw', key);

        return {
            encrypted: Array.from(new Uint8Array(encrypted)),
            key: Array.from(new Uint8Array(exportedKey)),
            iv: Array.from(iv)
        };
    }

    async decrypt(encryptedData) {
        const key = await crypto.subtle.importKey(
            'raw',
            new Uint8Array(encryptedData.key),
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
        );

        const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: new Uint8Array(encryptedData.iv) },
            key,
            new Uint8Array(encryptedData.encrypted)
        );

        const decoder = new TextDecoder();
        return JSON.parse(decoder.decode(decrypted));
    }

    async save(id, data) {
        try {
            if (!this.cache) await this.init();

            const encrypted = await this.encrypt(data);
            const response = new Response(JSON.stringify(encrypted));

            await this.cache.put(`/places/${id}`, response);
            return true;
        } catch (error) {
            logError('Error al guardar en cache:', error);
            return false;
        }
    }

    async get(id) {
        try {
            if (!this.cache) await this.init();

            const response = await this.cache.match(`/places/${id}`);
            if (!response) return null;

            const encrypted = await response.json();
            return await this.decrypt(encrypted);
        } catch (error) {
            logError('Error al obtener de cache:', error);
            return null;
        }
    }

    async getAll() {
        try {
            if (!this.cache) await this.init();

            const keys = await this.cache.keys();
            const places = [];

            for (const request of keys) {
                if (request.url.includes('/places/')) {
                    const response = await this.cache.match(request);
                    if (response) {
                        const encrypted = await response.json();
                        places.push(await this.decrypt(encrypted));
                    }
                }
            }

            return places;
        } catch (error) {
            logError('Error al obtener todos:', error);
            return [];
        }
    }

    async delete(id) {
        try {
            if (!this.cache) await this.init();
            return await this.cache.delete(`/places/${id}`);
        } catch (error) {
            logError('Error al eliminar:', error);
            return false;
        }
    }
}

export const touristPlacesStorage = new TouristPlacesStorage();