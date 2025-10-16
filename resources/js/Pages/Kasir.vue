<script setup>
import { onMounted, ref } from "vue";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.vue";
import SearchBar from "@/Components/SearchBar.vue";
import Card from "@/Components/Card.vue";
import Button from "@/Components/Button.vue";
import { Head } from "@inertiajs/vue3";
import { useCashier } from "@/Services/cashier.js";
import { useCart } from "@/Services/cart.js";

const props = defineProps({
    categories: {
        type: Array,
        default: () => [],
    },
});

const {
    products,
    loading,
    error,
    fetchProducts,
    setSearchQuery,
    setCategory,
    selectedCategory,
} = useCashier();

const { addItem } = useCart();
const searchQuery = ref("");

onMounted(() => {
    fetchProducts();
});

const handleSearch = (query) => {
    searchQuery.value = query;
    setSearchQuery(query);
};

const handleCategorySelect = (categoryId) => {
    setCategory(categoryId);
};

const resetCategory = () => {
    setCategory(null);
};

const addToCart = async (product) => {
    try {
        await addItem(product.id, 1);
    } catch (error) {
        console.error("Failed to add item to cart:", error);
    }
};
</script>

<template>
    <Head title="Kasir" />

    <AuthenticatedLayout>
        <div class="py-6">
            <div class="mx-auto px-6">
                <div
                    class="overflow-hidden bg-white shadow-sm sm:rounded-lg p-6"
                >
                    <div class="flex items-center gap-4 mb-6">
                        <SearchBar
                            class="flex-none w-full max-w-lg"
                            @search="handleSearch"
                            :value="searchQuery"
                            placeholder="Search products..."
                        ></SearchBar>

                        <div class="flex-1 overflow-x-auto">
                            <div class="flex gap-2 whitespace-nowrap">
                                <Button
                                    variant="primary"
                                    size="md"
                                    :class="{
                                        'bg-[#2C59E5]':
                                            selectedCategory === null,
                                        'bg-[#E8EDFC] !text-[#2C59E5] hover:bg-[#2C59E5] hover:!text-white':
                                            selectedCategory !== null,
                                    }"
                                    @click="resetCategory"
                                >
                                    All Categories
                                </Button>

                                <Button
                                    v-for="category in categories"
                                    :key="category.id"
                                    size="md"
                                    :class="{
                                        'bg-[#2C59E5]':
                                            selectedCategory === category.id,
                                        'bg-[#E8EDFC] !text-[#2C59E5] hover:bg-[#2C59E5] hover:!text-white':
                                            selectedCategory !== category.id,
                                    }"
                                    @click="handleCategorySelect(category.id)"
                                >
                                    {{ category.name }}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div v-if="loading" class="text-center py-8">
                        <p class="text-gray-500">Loading products...</p>
                    </div>

                    <div v-else-if="error" class="text-center py-8">
                        <p class="text-red-500">{{ error }}</p>
                        <Button @click="fetchProducts" class="mt-4"
                            >Retry</Button
                        >
                    </div>

                    <div
                        v-else-if="products.length === 0"
                        class="text-center py-8"
                    >
                        <p class="text-gray-500">No products found</p>
                    </div>

                    <div
                        v-else
                        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        <Card
                            v-for="product in products"
                            :key="product.id"
                            :product="product"
                            @add-to-cart="addToCart"
                        ></Card>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
