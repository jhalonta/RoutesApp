import { logInfo, logError } from '@/utils/logger';

export function downloadModelFile(modelData, filename = null) {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const finalFilename = filename || `lightfm-model-${timestamp}.json`;

        const dataStr = JSON.stringify(modelData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = finalFilename;
        link.click();

        logInfo(`Modelo descargado: ${finalFilename}`);
        return finalFilename;

    } catch (error) {
        logError('Error descargando modelo:', error);
        throw error;
    }
}

export function loadModelFromImport(modelData) {
    try {
        if (!modelData || !modelData.version || !modelData.weights) {
            throw new Error('Datos de modelo inválidos');
        }

        logInfo('Modelo cargado desde import');
        return modelData;

    } catch (error) {
        logError('Error cargando modelo desde import:', error);
        throw error;
    }
}