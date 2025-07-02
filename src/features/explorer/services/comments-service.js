import { db } from '@/services/firebase-config';
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    getDocs,
    serverTimestamp,
    getDoc
} from 'firebase/firestore';
import { getStoredUserData, getStoredAuthData } from '@/features/authentication/services/auth-service';
import { logInfo, logError } from '@/utils/logger';

export const commentsService = {
    async addComment(placeId, commentData) {
        try {
            const userData = await getStoredUserData();
            const authData = await getStoredAuthData();

            if (!userData || !authData) throw new Error('Usuario no autenticado');

            const docRef = await addDoc(collection(db, 'comments'), {
                placeId,
                userId: userData.uid,
                userName: userData.name || 'Usuario Anónimo',
                userEmail: userData.email,
                rating: commentData.rating,
                comment: commentData.comment,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                likes: 0,
                helpful: 0
            });

            logInfo(`Comentario agregado: ${docRef.id}`);
            return docRef.id;
        } catch (error) {
            logError(`Error al agregar comentario: ${error.message}`);
            throw error;
        }
    },

    async updateComment(commentId, updateData) {
        try {
            const userData = await getStoredUserData();
            if (!userData) throw new Error('Usuario no autenticado');

            const commentRef = doc(db, 'comments', commentId);
            const commentDoc = await getDoc(commentRef);

            if (!commentDoc.exists()) throw new Error('Comentario no encontrado');
            if (commentDoc.data().userId !== userData.uid) throw new Error('No autorizado');

            await updateDoc(commentRef, {
                ...updateData,
                updatedAt: serverTimestamp()
            });

            logInfo(`Comentario actualizado: ${commentId}`);
        } catch (error) {
            logError(`Error al actualizar comentario: ${error.message}`);
            throw error;
        }
    },

    async deleteComment(commentId) {
        try {
            const userData = await getStoredUserData();
            if (!userData) throw new Error('Usuario no autenticado');

            const commentRef = doc(db, 'comments', commentId);
            const commentDoc = await getDoc(commentRef);

            if (!commentDoc.exists()) throw new Error('Comentario no encontrado');
            if (commentDoc.data().userId !== userData.uid) throw new Error('No autorizado');

            await deleteDoc(commentRef);
            logInfo(`Comentario eliminado: ${commentId}`);
        } catch (error) {
            logError(`Error al eliminar comentario: ${error.message}`);
            throw error;
        }
    },

    async getComments(placeId, lastDoc = null, pageSize = 12) {
        try {
            let q;

            if (lastDoc) {
                q = query(
                    collection(db, 'comments'),
                    where('placeId', '==', placeId),
                    orderBy('helpful', 'desc'),
                    orderBy('createdAt', 'desc'),
                    startAfter(lastDoc),
                    limit(pageSize)
                );
            } else {
                q = query(
                    collection(db, 'comments'),
                    where('placeId', '==', placeId),
                    orderBy('helpful', 'desc'),
                    orderBy('createdAt', 'desc'),
                    limit(pageSize)
                );
            }

            const snapshot = await getDocs(q);
            const comments = [];

            snapshot.forEach((doc) => {
                comments.push({
                    id: doc.id,
                    ...doc.data(),
                    createdAt: doc.data().createdAt?.toDate() || new Date()
                });
            });

            const lastVisible = snapshot.docs[snapshot.docs.length - 1];

            return {
                comments,
                lastDoc: lastVisible,
                hasMore: snapshot.docs.length === pageSize
            };
        } catch (error) {
            logError(`Error al obtener comentarios: ${error.message}`);
            throw error;
        }
    },

    async getUserComment(placeId) {
        try {
            const userData = await getStoredUserData();
            if (!userData) return null;

            const q = query(
                collection(db, 'comments'),
                where('placeId', '==', placeId),
                where('userId', '==', userData.uid),
                limit(1)
            );

            const snapshot = await getDocs(q);

            if (snapshot.empty) return null;

            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            };
        } catch (error) {
            logError(`Error al obtener comentario del usuario: ${error.message}`);
            return null;
        }
    },

    async markAsHelpful(commentId) {
        try {
            const commentRef = doc(db, 'comments', commentId);
            const commentDoc = await getDoc(commentRef);

            if (!commentDoc.exists()) throw new Error('Comentario no encontrado');

            await updateDoc(commentRef, {
                helpful: (commentDoc.data().helpful || 0) + 1
            });

            logInfo(`Comentario marcado como útil: ${commentId}`);
        } catch (error) {
            logError(`Error al marcar como útil: ${error.message}`);
            throw error;
        }
    }
};