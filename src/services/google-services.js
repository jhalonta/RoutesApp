import { logInfo, logError } from '@/utils/logger';

export const googleServices = {
    apiKey: 'AIzaSyCqeDMZ3EMF5NKGTZjFcAmsc18Vfq45_Xo',
    googlePromise: null,

    async loadMapsApi() {
        if (this.googlePromise) {
            return this.googlePromise;
        }

        logInfo('Iniciando carga de Google Maps API');

        this.googlePromise = new Promise((resolve, reject) => {
            if (window.google && window.google.maps) {
                logInfo('La API de Google Maps ya está disponible');
                resolve(window.google);
                return;
            }

            const callbackName = 'googleMapsCallback_' + Date.now();

            window[callbackName] = () => {
                logInfo('API de Google Maps cargada correctamente');
                delete window[callbackName];
                resolve(window.google);
            };

            const existingScript = document.getElementById('google-maps-script');
            if (existingScript) {
                existingScript.remove();
            }

            const script = document.createElement('script');
            script.id = 'google-maps-script';
            // Cargar la versión beta para acceder a las nuevas APIs
            script.src = `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&libraries=places&callback=${callbackName}&v=beta`;
            script.async = true;
            script.defer = true;

            script.onerror = (error) => {
                this.googlePromise = null;
                logError('Error al cargar la API de Google Maps');
                reject(error);
            };

            document.head.appendChild(script);
        });

        return this.googlePromise;
    }
};