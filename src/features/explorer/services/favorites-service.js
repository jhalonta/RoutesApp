import {
    collection,
    doc,
    setDoc,
    deleteDoc,
    getDocs,
    query,
    where,
    serverTimestamp,
    getDoc
} from 'firebase/firestore';
import { db } from '@/services/firebase-config';
import { getStoredUserData } from '@/features/authentication/services/auth-service';
import { logInfo, logError } from '@/utils/logger';

export const favoritesService = {
    async addFavorite(place) {
        try {
            const userData = await getStoredUserData();
            if (!userData || !userData.uid) {
                throw new Error('Usuario no autenticado');
            }

            const favoriteId = `${userData.uid}_${place.id}`;
            await setDoc(doc(db, 'favorites', favoriteId), {
                userId: userData.uid,
                placeId: place.id,
                placeName: place.name,
                placeImage: place.image,
                placeLocation: place.location,
                placeRating: place.rating,
                placeType: place.type,
                createdAt: serverTimestamp()
            });
            logInfo(`Favorito agregado: ${place.id}`);
            return true;
        } catch (error) {
            logError(`Error al agregar favorito: ${error.message}`);
            throw error;
        }
    },

    async removeFavorite(placeId) {
        try {
            const userData = await getStoredUserData();
            if (!userData || !userData.uid) {
                throw new Error('Usuario no autenticado');
            }

            const favoriteId = `${userData.uid}_${placeId}`;
            await deleteDoc(doc(db, 'favorites', favoriteId));
            logInfo(`Favorito eliminado: ${placeId}`);
            return true;
        } catch (error) {
            logError(`Error al eliminar favorito: ${error.message}`);
            throw error;
        }
    },

    async getUserFavorites() {
        try {
            const userData = await getStoredUserData();
            if (!userData || !userData.uid) {
                return [];
            }

            const q = query(collection(db, 'favorites'), where('userId', '==', userData.uid));
            const querySnapshot = await getDocs(q);
            const favorites = [];
            querySnapshot.forEach((doc) => {
                favorites.push({ id: doc.id, ...doc.data() });
            });
            logInfo(`Favoritos obtenidos: ${favorites.length}`);
            return favorites;
        } catch (error) {
            logError(`Error al obtener favoritos: ${error.message}`);
            throw error;
        }
    },

    async isFavorite(placeId) {
        try {
            const userData = await getStoredUserData();
            if (!userData || !userData.uid) {
                return false;
            }

            const favoriteId = `${userData.uid}_${placeId}`;
            const docRef = doc(db, 'favorites', favoriteId);
            const docSnap = await getDoc(docRef);
            return docSnap.exists();
        } catch (error) {
            logError(`Error al verificar favorito: ${error.message}`);
            return false;
        }
    }
};