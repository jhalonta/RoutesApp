import { db } from '@/services/firebase-config';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { logError } from '@/utils/logger';

export const placesService = {
    async getRecommendedPlaces() {
        try {
            const placesRef = collection(db, 'places');
            const q = query(placesRef, where('recommended', '==', true), limit(4));
            const snapshot = await getDocs(q);

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            logError('Error en placesService.getRecommendedPlaces: ' + error.message);
            return [];
        }
    },

    async getPlaceById(id) {
        try {
            const placeRef = doc(db, 'places', id);
            const placeSnap = await getDoc(placeRef);

            if (placeSnap.exists()) {
                return {
                    id: placeSnap.id,
                    ...placeSnap.data()
                };
            }
            return null;
        } catch (error) {
            logError('Error en placesService.getPlaceById: ' + error.message);
            return null;
        }
    }
};
