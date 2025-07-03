import { db, auth } from '@/services/firebase-config';
import {
    collection,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    serverTimestamp,
    updateDoc,
    doc,
    getDoc
} from 'firebase/firestore';
import { logInfo, logError } from '@/utils/logger';

class VisitHistoryService {
    async recordVisit(placeData) {
        try {
            if (!auth.currentUser) {
                throw new Error('Usuario no autenticado');
            }

            const visitData = {
                userId: auth.currentUser.uid,
                placeId: placeData.id,
                placeName: placeData.name,
                placeImage: placeData.image,
                placeLocation: placeData.location,
                placeType: placeData.type,
                placeRating: placeData.rating,
                visitedAt: serverTimestamp(),
                duration: 0
            };

            const docRef = await addDoc(collection(db, 'visitHistory'), visitData);
            logInfo('Visita registrada: ' + docRef.id);
            return docRef.id;
        } catch (error) {
            logError('Error al registrar visita: ' + error.message);
            throw error;
        }
    }

    async updateVisitDuration(visitId, duration) {
        try {
            const visitRef = doc(db, 'visitHistory', visitId);
            await updateDoc(visitRef, {
                duration: duration,
                updatedAt: serverTimestamp()
            });
            logInfo('Duración de visita actualizada');
        } catch (error) {
            logError('Error al actualizar duración: ' + error.message);
        }
    }

    async getRecentVisits(limitCount = 4) {
        try {
            if (!auth.currentUser) {
                throw new Error('Usuario no autenticado');
            }

            const q = query(
                collection(db, 'visitHistory'),
                where('userId', '==', auth.currentUser.uid),
                orderBy('visitedAt', 'desc'),
                limit(limitCount)
            );

            const querySnapshot = await getDocs(q);
            const visits = [];

            querySnapshot.forEach((doc) => {
                visits.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return visits;
        } catch (error) {
            logError('Error al obtener visitas recientes: ' + error.message);
            throw error;
        }
    }

    async getAllVisits() {
        try {
            if (!auth.currentUser) {
                throw new Error('Usuario no autenticado');
            }

            const q = query(
                collection(db, 'visitHistory'),
                where('userId', '==', auth.currentUser.uid),
                orderBy('visitedAt', 'desc')
            );

            const querySnapshot = await getDocs(q);
            const visits = [];

            querySnapshot.forEach((doc) => {
                visits.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return visits;
        } catch (error) {
            logError('Error al obtener historial completo: ' + error.message);
            throw error;
        }
    }

    async getVisitStats() {
        try {
            const visits = await this.getAllVisits();

            const stats = {
                totalVisits: visits.length,
                totalDuration: visits.reduce((acc, visit) => acc + (visit.duration || 0), 0),
                favoriteType: this.getMostFrequentType(visits),
                lastVisit: visits[0] || null
            };

            return stats;
        } catch (error) {
            logError('Error al obtener estadísticas: ' + error.message);
            throw error;
        }
    }

    getMostFrequentType(visits) {
        const typeCounts = {};
        visits.forEach(visit => {
            if (visit.placeType) {
                typeCounts[visit.placeType] = (typeCounts[visit.placeType] || 0) + 1;
            }
        });

        let maxCount = 0;
        let favoriteType = null;

        Object.entries(typeCounts).forEach(([type, count]) => {
            if (count > maxCount) {
                maxCount = count;
                favoriteType = type;
            }
        });

        return favoriteType;
    }
}

export const visitHistoryService = new VisitHistoryService();