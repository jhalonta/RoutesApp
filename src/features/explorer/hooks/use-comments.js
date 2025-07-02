import { ref, computed, watch, onMounted } from 'vue';
import { commentsService } from '@/features/explorer/services/comments-service';
import { getStoredUserData, getStoredAuthData } from '@/features/authentication/services/auth-service';
import { logInfo, logError } from '@/utils/logger';

export function useComments(placeId) {
    const comments = ref([]);
    const userComment = ref(null);
    const lastCommentDoc = ref(null);
    const hasMoreComments = ref(true);
    const currentUser = ref(null);

    const isLoadingComments = ref(false);
    const isLoadingMore = ref(false);
    const isSubmittingComment = ref(false);
    const showCommentForm = ref(false);
    const isEditingComment = ref(false);

    const newComment = ref({
        rating: 5,
        comment: ''
    });

    const totalComments = computed(() => {
        const commentsCount = comments.value.length;
        const userCommentCount = userComment.value ? 1 : 0;
        return commentsCount + userCommentCount;
    });

    const displayedComments = computed(() => {
        const allComments = [];

        if (userComment.value && !isEditingComment.value) {
            allComments.push({ ...userComment.value, isUserComment: true });
        }

        const otherComments = comments.value.filter(c => {
            return currentUser.value ? c.userId !== currentUser.value.uid : true;
        });
        allComments.push(...otherComments);

        return allComments;
    });

    const initializeUser = async () => {
        try {
            const userData = await getStoredUserData();
            const authData = await getStoredAuthData();

            if (userData && authData) {
                currentUser.value = userData;

                if (placeId.value) {
                    await loadUserComment();
                }
            }
        } catch (error) {
            logError(`Error inicializando usuario: ${error.message}`);
        }
    };

    const loadComments = async () => {
        if (!placeId.value || isLoadingComments.value) return;

        isLoadingComments.value = true;
        try {
            const result = await commentsService.getComments(placeId.value);
            comments.value = result.comments;
            lastCommentDoc.value = result.lastDoc;
            hasMoreComments.value = result.hasMore;
            logInfo(`Comentarios cargados: ${result.comments.length}`);
        } catch (error) {
            logError(`Error al cargar comentarios: ${error.message}`);
        } finally {
            isLoadingComments.value = false;
        }
    };

    const loadMoreComments = async () => {
        if (!hasMoreComments.value || isLoadingMore.value || !lastCommentDoc.value) return;

        isLoadingMore.value = true;
        try {
            const result = await commentsService.getComments(
                placeId.value,
                lastCommentDoc.value
            );
            comments.value.push(...result.comments);
            lastCommentDoc.value = result.lastDoc;
            hasMoreComments.value = result.hasMore;
            logInfo(`Más comentarios cargados: ${result.comments.length}`);
        } catch (error) {
            logError(`Error al cargar más comentarios: ${error.message}`);
        } finally {
            isLoadingMore.value = false;
        }
    };

    const loadUserComment = async () => {
        try {
            userComment.value = await commentsService.getUserComment(placeId.value);
        } catch (error) {
            logError(`Error al cargar comentario del usuario: ${error.message}`);
        }
    };

    const submitComment = async () => {
        if (!newComment.value.comment.trim() || !currentUser.value) return;

        isSubmittingComment.value = true;
        try {
            if (isEditingComment.value && userComment.value) {
                await commentsService.updateComment(userComment.value.id, {
                    rating: newComment.value.rating,
                    comment: newComment.value.comment
                });
                userComment.value.rating = newComment.value.rating;
                userComment.value.comment = newComment.value.comment;
                logInfo('Comentario actualizado exitosamente');
            } else {
                await commentsService.addComment(placeId.value, newComment.value);
                await loadUserComment();
                logInfo('Comentario agregado exitosamente');
            }

            resetForm();
        } catch (error) {
            logError(`Error al enviar comentario: ${error.message}`);
            throw error;
        } finally {
            isSubmittingComment.value = false;
        }
    };

    const editComment = () => {
        if (!userComment.value) return;

        newComment.value = {
            rating: userComment.value.rating,
            comment: userComment.value.comment
        };
        isEditingComment.value = true;
        showCommentForm.value = true;
    };

    const deleteComment = async () => {
        if (!userComment.value) return;

        try {
            await commentsService.deleteComment(userComment.value.id);
            userComment.value = null;
            logInfo('Comentario eliminado exitosamente');
        } catch (error) {
            logError(`Error al eliminar comentario: ${error.message}`);
            throw error;
        }
    };

    const markAsHelpful = async (commentId) => {
        try {
            await commentsService.markAsHelpful(commentId);
            const comment = comments.value.find(c => c.id === commentId);
            if (comment) {
                comment.helpful = (comment.helpful || 0) + 1;
            }
        } catch (error) {
            logError(`Error al marcar como útil: ${error.message}`);
        }
    };

    const resetForm = () => {
        showCommentForm.value = false;
        isEditingComment.value = false;
        newComment.value = { rating: 5, comment: '' };
    };

    const cancelForm = () => {
        resetForm();
    };

    const formatDate = (date) => {
        if (!date) return '';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(date).toLocaleDateString('es-ES', options);
    };

    const resetData = () => {
        comments.value = [];
        userComment.value = null;
        lastCommentDoc.value = null;
        hasMoreComments.value = true;
    };

    watch(placeId, (newId) => {
        if (newId) {
            resetData();
            loadComments();
            if (currentUser.value) {
                loadUserComment();
            }
        }
    });

    onMounted(() => {
        initializeUser();
    });

    return {
        comments,
        userComment,
        currentUser,
        totalComments,
        displayedComments,
        hasMoreComments,

        isLoadingComments,
        isLoadingMore,
        isSubmittingComment,
        showCommentForm,
        isEditingComment,

        newComment,

        loadComments,
        loadMoreComments,
        submitComment,
        editComment,
        deleteComment,
        markAsHelpful,
        cancelForm,
        formatDate
    };
}