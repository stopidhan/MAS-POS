import axios from "axios";
import { ref } from "vue";

export const useCashier = () => {
    const products = ref([]);
    const loading = ref(false);
    const error = ref(null);
    const searchQuery = ref("");
    const selectedCategory = ref(null);

    const fetchProducts = async (category = null, query = "") => {
        try {
            loading.value = true;
            error.value = null;

            let url = route("products.index");
            let params = {};

            if (category) {
                params.category_id = category;
            }

            if (query) {
                params.search = query;
            }

            const response = await axios.get(url, { params });
            products.value = response.data.data || response.data;
        } catch (err) {
            error.value = "Failed to load products";
            console.error("Error fetching products:", err);
        } finally {
            loading.value = false;
        }
    };

    const setSearchQuery = (query) => {
        searchQuery.value = query;
        fetchProducts(selectedCategory.value, query);
    };

    const setCategory = (categoryId) => {
        selectedCategory.value = categoryId;
        fetchProducts(categoryId, searchQuery.value);
    };

    return {
        products,
        loading,
        error,
        fetchProducts,
        setSearchQuery,
        setCategory,
        searchQuery,
        selectedCategory,
    };
};
