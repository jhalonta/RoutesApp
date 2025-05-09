import { ref } from 'vue';
import { logInfo, logError, logDebug } from '@/utils/logger';

export function homeComposable() {
    const isLoading = ref(false);
    const processingProgress = ref(25);
    const showCharts = ref(false);
    const selectedFile = ref(null);

    // Inicializar la vista
    const initializeView = () => {
        setTimeout(() => {
            showCharts.value = true;
        }, 800);

        logInfo('Dashboard cargado correctamente');
    };

    // Función para manejar la selección de archivo
    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            selectedFile.value = file;
            logInfo(`Archivo seleccionado: ${file.name}`);
        }
    };

    // Función para agregar datos
    const agregarDatos = () => {
        logInfo('Solicitud para agregar datos');
    };

    // Función para procesar datos
    const procesarDatos = () => {
        if (!selectedFile.value) {
            logError('No se ha seleccionado ningún archivo CSV para procesar');
            return;
        }

        if (isLoading.value) return;

        isLoading.value = true;
        processingProgress.value = 0;
        logInfo(`Iniciando procesamiento de datos del archivo: ${selectedFile.value.name}`);

        // Simulación del progreso de procesamiento
        const interval = setInterval(() => {
            processingProgress.value += 5;
            if (processingProgress.value >= 100) {
                clearInterval(interval);
                isLoading.value = false;
                logInfo('Procesamiento de datos completado');
            }
        }, 300);
    };

    // Inicializar la vista al crear el composable
    initializeView();

    return {
        isLoading,
        processingProgress,
        showCharts,
        agregarDatos,
        procesarDatos,
        handleFileSelect,
        selectedFile
    };
}