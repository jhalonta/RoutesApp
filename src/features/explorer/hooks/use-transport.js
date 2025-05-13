import { ref } from 'vue';

export function useTransport() {
    const activeTransportType = ref('pie');

    const transportTypes = [
        { id: 'pie', name: 'A pie', icon: 'person-walking', color: 'bg-blue-500' },
        { id: 'auto', name: 'Conducir', icon: 'car', color: 'bg-red-500' },
        { id: 'bici', name: 'Bici', icon: 'bicycle', color: 'bg-green-500' },
        { id: 'combi', name: 'Compartir', icon: 'users', color: 'bg-purple-500' },
    ];

    const setActiveTransportType = (typeId) => {
        activeTransportType.value = typeId;
    };

    return {
        activeTransportType,
        transportTypes,
        setActiveTransportType
    };
}