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

export async function readModelFile(file) {
    try {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const modelData = JSON.parse(e.target.result);

                    if (!modelData.version || !modelData.weights) {
                        reject(new Error('Archivo de modelo inválido'));
                        return;
                    }

                    logInfo(`Modelo cargado desde archivo: ${file.name}`);
                    resolve(modelData);

                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Error leyendo archivo'));
            reader.readAsText(file);
        });

    } catch (error) {
        logError('Error cargando archivo de modelo:', error);
        throw error;
    }
}