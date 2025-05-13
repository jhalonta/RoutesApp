import { ref } from 'vue';

export function useCategories() {
    const activeCategory = ref('todas');

    const categories = [
        { id: 'todas', name: 'Todos' },
        { id: 'cultural', name: 'Recorrido cultural' },
        { id: 'natural', name: 'Experiencia natural' },
        { id: 'optima', name: 'Experiencia gastronómica' }
    ];

    const setActiveCategory = (categoryId) => {
        activeCategory.value = categoryId;
    };

    return {
        activeCategory,
        categories,
        setActiveCategory
    };
}