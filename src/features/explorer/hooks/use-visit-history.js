import { ref, onMounted } from 'vue';
import { visitHistoryService } from '@/features/explorer/services/visit-history-service';
import { logInfo, logError } from '@/utils/logger';

export function useVisitHistory() {
    const recentVisits = ref([]);
    const allVisits = ref([]);
    const visitStats = ref(null);
    const loading = ref(false);
    const error = ref(null);
    const currentVisitId = ref(null);
    const visitStartTime = ref(null);

    const fetchRecentVisits = async () => {
        loading.value = true;
        error.value = null;

        try {
            const visits = await visitHistoryService.getRecentVisits(4);
            recentVisits.value = visits;
            logInfo('Visitas recientes cargadas');
        } catch (err) {
            error.value = 'Error al cargar visitas recientes';
            logError('Error cargando visitas: ' + err.message);
        } finally {
            loading.value = false;
        }
    };

    const fetchAllVisits = async () => {
        loading.value = true;
        error.value = null;

        try {
            const visits = await visitHistoryService.getAllVisits();
            allVisits.value = visits;
            logInfo('Historial completo cargado');
        } catch (err) {
            error.value = 'Error al cargar el historial';
            logError('Error cargando historial: ' + err.message);
        } finally {
            loading.value = false;
        }
    };

    const fetchVisitStats = async () => {
        try {
            const stats = await visitHistoryService.getVisitStats();
            visitStats.value = stats;
        } catch (err) {
            logError('Error cargando estadísticas: ' + err.message);
        }
    };

    const recordVisit = async (placeData) => {
        try {
            visitStartTime.value = Date.now();
            const visitId = await visitHistoryService.recordVisit(placeData);
            currentVisitId.value = visitId;

            await fetchRecentVisits();
            return visitId;
        } catch (err) {
            logError('Error registrando visita: ' + err.message);
            throw err;
        }
    };

    const endVisit = async () => {
        if (currentVisitId.value && visitStartTime.value) {
            const duration = Math.floor((Date.now() - visitStartTime.value) / 1000);
            await visitHistoryService.updateVisitDuration(currentVisitId.value, duration);
            currentVisitId.value = null;
            visitStartTime.value = null;
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp?.seconds) return '';

        const date = new Date(timestamp.seconds * 1000);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            const hours = date.getHours();
            const minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const displayHours = hours % 12 || 12;
            return `Hoy ${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        } else if (diffDays === 1) {
            return 'Ayer';
        } else if (diffDays < 7) {
            return `Hace ${diffDays} días`;
        } else {
            return date.toLocaleDateString('es-ES', {
                day: 'numeric',
                month: 'short',
                year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
            });
        }
    };

    const formatDuration = (seconds) => {
        if (!seconds) return 'Visita rápida';

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);

        if (hours > 0) {
            return `${hours}h ${minutes}min`;
        } else if (minutes > 0) {
            return `${minutes} min`;
        } else {
            return 'Menos de 1 min';
        }
    };

    onMounted(() => {
        fetchRecentVisits();
    });

    return {
        recentVisits,
        allVisits,
        visitStats,
        loading,
        error,
        fetchRecentVisits,
        fetchAllVisits,
        fetchVisitStats,
        recordVisit,
        endVisit,
        formatDate,
        formatDuration
    };
}