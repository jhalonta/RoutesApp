import { db } from '@/services/firebase-config';
import {
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    increment
} from 'firebase/firestore';
import { logInfo, logError, logDebug } from '@/utils/logger';
import { touristPlacesStorage } from '@/features/admin/storage/tourist-places-storage';

const COLLECTION_NAME = 'lugares_turisticos';

export const touristPlacesService = {
    async create(placeData) {
        try {
            const timestamp = serverTimestamp();
            const newPlace = {
                ...placeData,
                creado_en: timestamp,
                actualizado_en: timestamp,
                activo: true,
                visitas: 0
            };

            await setDoc(doc(db, COLLECTION_NAME, placeData.id), newPlace);
            await touristPlacesStorage.save(placeData.id, {
                ...newPlace,
                creado_en: new Date().toISOString(),
                actualizado_en: new Date().toISOString()
            });

            return { success: true, id: placeData.id };
        } catch (error) {
            logError('Error al crear lugar:', error);
            throw error;
        }
    },

    async update(id, placeData) {
        try {
            const updateData = {
                ...placeData,
                actualizado_en: serverTimestamp()
            };

            await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

            const cached = await touristPlacesStorage.get(id);
            if (cached) {
                await touristPlacesStorage.save(id, {
                    ...cached,
                    ...placeData,
                    actualizado_en: new Date().toISOString()
                });
            }

            return { success: true, id };
        } catch (error) {
            logError('Error al actualizar:', error);
            throw error;
        }
    },

    async getById(id) {
        try {
            const cached = await touristPlacesStorage.get(id);
            if (cached) return cached;

            const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
            if (!docSnap.exists()) return null;

            const data = { id: docSnap.id, ...docSnap.data() };
            await touristPlacesStorage.save(id, data);

            return data;
        } catch (error) {
            logError('Error al obtener:', error);
            throw error;
        }
    },

    async getAll(filters = {}) {
        try {
            if (!filters || Object.keys(filters).length === 0) {
                const cached = await touristPlacesStorage.getAll();
                if (cached.length > 0) return cached;
            }

            let q = collection(db, COLLECTION_NAME);

            if (filters.categoria) {
                q = query(q, where('vista_previa.categorias', 'array-contains', filters.categoria));
            }

            if (filters.activo !== undefined) {
                q = query(q, where('activo', '==', filters.activo));
            }

            q = query(q, orderBy('creado_en', 'desc'));

            if (filters.limite) {
                q = query(q, limit(filters.limite));
            }

            const querySnapshot = await getDocs(q);
            const places = [];

            for (const doc of querySnapshot.docs) {
                const data = { id: doc.id, ...doc.data() };
                places.push(data);

                if (!filters || Object.keys(filters).length === 0) {
                    await touristPlacesStorage.save(doc.id, data);
                }
            }

            return places;
        } catch (error) {
            logError('Error al obtener todos:', error);
            throw error;
        }
    },

    async delete(id) {
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, id));
            await touristPlacesStorage.delete(id);
            return { success: true, id };
        } catch (error) {
            logError('Error al eliminar:', error);
            throw error;
        }
    },

    async deactivate(id) {
        try {
            await updateDoc(doc(db, COLLECTION_NAME, id), {
                activo: false,
                actualizado_en: serverTimestamp()
            });

            const cached = await touristPlacesStorage.get(id);
            if (cached) {
                await touristPlacesStorage.save(id, {
                    ...cached,
                    activo: false,
                    actualizado_en: new Date().toISOString()
                });
            }

            return { success: true, id };
        } catch (error) {
            logError('Error al desactivar:', error);
            throw error;
        }
    },

    async incrementVisits(id) {
        try {
            await updateDoc(doc(db, COLLECTION_NAME, id), {
                visitas: increment(1)
            });

            const cached = await touristPlacesStorage.get(id);
            if (cached) {
                await touristPlacesStorage.save(id, {
                    ...cached,
                    visitas: (cached.visitas || 0) + 1
                });
            }

            return { success: true };
        } catch (error) {
            logError('Error al incrementar visitas:', error);
            throw error;
        }
    },

    async search(term) {
        try {
            const termLower = term.toLowerCase();
            const places = [];

            const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const nombre = data.nombre?.toLowerCase() || '';
                const descripcion = data.vista_previa?.descripcion_corta?.toLowerCase() || '';

                if (nombre.includes(termLower) || descripcion.includes(termLower)) {
                    places.push({ id: doc.id, ...data });
                }
            });

            return places;
        } catch (error) {
            logError('Error al buscar:', error);
            throw error;
        }
    },

    async checkIdAvailability(id) {
        try {
            const cached = await touristPlacesStorage.get(id);
            if (cached) return false;

            const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
            return !docSnap.exists();
        } catch (error) {
            logError('Error al verificar ID:', error);
            throw error;
        }
    }
};