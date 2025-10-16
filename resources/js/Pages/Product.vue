<script setup>
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.vue";
import Button from "@/Components/Button.vue";
import Modal from "@/Components/Modal.vue";
import InputField from "@/Components/InputField.vue";
import InputLabel from "@/Components/InputLabel.vue";
import InputFile from "@/Components/InputFile.vue";
import Dropdown from "@/Components/Dropdown.vue";
import { Head } from "@inertiajs/vue3";
import { onMounted, ref } from "vue";
import { useProduct } from "@/Services/product.js";

const props = defineProps({
    categories: Array,
});

const showModal = ref(false);

const {
    product,
    previewImage,
    productsList,
    categoriesList,
    editMode,
    errors,
    loading,
    fetchProducts,
    fetchCategories,
    handlePhotoChange,
    removePhoto,
    submitForm,
    editProduct,
    deleteProduct,
    resetForm,
} = useProduct(props.categories);

const openModal = (item = null) => {
    if (item) {
        editProduct(item);
    } else {
        resetForm();
    }
    showModal.value = true;
};

const closeModal = () => {
    showModal.value = false;
    resetForm();
};

const handleSubmit = async () => {
    await submitForm();
    if (Object.keys(errors.value).length === 0) {
        closeModal();
    }
};

onMounted(() => {
    fetchProducts();
    if (!props.categories || props.categories.length === 0) {
        fetchCategories();
    }
});
</script>

<template>
    <Head title="Product" />

    <AuthenticatedLayout>
        <div class="py-6">
            <div class="mx-auto px-6">
                <div
                    class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6"
                >
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold text-gray-900">
                            Daftar Produk
                        </h2>
                        <Button variant="primary" @click="openModal()"
                            >Tambah Produk</Button
                        >
                    </div>

                    <div class="relative overflow-x-auto">
                        <table class="w-full text-sm text-left text-gray-500">
                            <thead
                                class="text-xs text-gray-700 uppercase bg-gray-50"
                            >
                                <tr>
                                    <th class="px-6 py-3">Foto</th>
                                    <th class="px-6 py-3">Nama Produk</th>
                                    <th class="px-6 py-3">Kategori</th>
                                    <th class="px-6 py-3">Harga</th>
                                    <th class="px-6 py-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="loading">
                                    <td
                                        colspan="5"
                                        class="px-6 py-4 text-center"
                                    >
                                        <span class="text-sm text-gray-500"
                                            >Loading products...</span
                                        >
                                    </td>
                                </tr>
                                <tr v-else-if="productsList.length === 0">
                                    <td
                                        colspan="5"
                                        class="px-6 py-10 text-center"
                                    >
                                        <p class="text-gray-500 font-medium">
                                            Belum ada produk
                                        </p>
                                    </td>
                                </tr>
                                <tr v-for="item in productsList" :key="item.id">
                                    <td class="px-6 py-4">
                                        <img
                                            v-if="item.photo_url"
                                            :src="item.photo_url"
                                            alt="Product"
                                            class="w-16 h-16 object-cover rounded"
                                        />
                                        <div
                                            v-else
                                            class="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-gray-500"
                                        >
                                            No Image
                                        </div>
                                    </td>
                                    <td
                                        class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                                    >
                                        {{ item.name }}
                                    </td>
                                    <td
                                        class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                                    >
                                        {{
                                            item.category
                                                ? item.category.name
                                                : "No category"
                                        }}
                                    </td>
                                    <td
                                        class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                                    >
                                        {{
                                            Number(item.price).toLocaleString(
                                                "id-ID",
                                                {
                                                    style: "currency",
                                                    currency: "IDR",
                                                }
                                            )
                                        }}
                                    </td>
                                    <td class="px-6 py-4 space-x-2">
                                        <Button
                                            @click="openModal(item)"
                                            size="sm"
                                            >Edit</Button
                                        >
                                        <Button
                                            @click="deleteProduct(item.id)"
                                            size="sm"
                                            variant="danger"
                                            >Delete</Button
                                        >
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- Product Form Modal -->
        <Modal :show="showModal" @close="closeModal">
            <div class="p-6">
                <h2 class="text-lg font-medium text-gray-900">
                    {{ editMode ? "Edit Produk" : "Tambah Produk" }}
                </h2>

                <form @submit.prevent="handleSubmit" class="mt-6 space-y-6">
                    <div>
                        <InputLabel for="name" value="Nama Produk" />
                        <InputField
                            id="name"
                            :modelValue="product.name"
                            @update:modelValue="
                                (value) => (product.name = value)
                            "
                            type="text"
                            class="mt-1 block w-full"
                            required
                            placeholder="Masukkan nama produk"
                        />
                        <div
                            v-if="errors.name"
                            class="text-red-500 text-sm mt-1"
                        >
                            {{ errors.name[0] }}
                        </div>
                    </div>

                    <div>
                        <InputLabel for="price" value="Harga" />
                        <InputField
                            id="price"
                            :modelValue="product.price"
                            @update:modelValue="
                                (value) => (product.price = value)
                            "
                            type="number"
                            class="mt-1 block w-full"
                            required
                            placeholder="10000"
                        />
                        <div
                            v-if="errors.price"
                            class="text-red-500 text-sm mt-1"
                        >
                            {{ errors.price[0] }}
                        </div>
                    </div>

                    <div>
                        <InputLabel for="category" value="Kategori" />
                        <Dropdown class="mt-1 w-full" width="full">
                            <template #trigger>
                                <button
                                    type="button"
                                    class="flex items-center justify-between w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    {{
                                        categoriesList.find(
                                            (c) => c.id === product.category_id
                                        )?.name || "Select category"
                                    }}
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 ml-2"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fill-rule="evenodd"
                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                            clip-rule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </template>
                            <template #content>
                                <div class="py-1 w-full">
                                    <button
                                        v-for="category in categoriesList"
                                        :key="category.id"
                                        type="button"
                                        class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        @click="
                                            product.category_id = category.id
                                        "
                                    >
                                        {{ category.name }}
                                    </button>
                                    <div
                                        v-if="categoriesList.length === 0"
                                        class="px-4 py-2 text-sm text-gray-500"
                                    >
                                        No categories available
                                    </div>
                                </div>
                            </template>
                        </Dropdown>
                        <div
                            v-if="errors.category_id"
                            class="text-red-500 text-sm mt-1"
                        >
                            {{ errors.category_id[0] }}
                        </div>
                    </div>

                    <div>
                        <InputLabel for="photo" value="Foto Produk" />
                        <div class="mt-1">
                            <InputFile
                                @change="handlePhotoChange"
                                @remove="removePhoto"
                                :selectedFile="product.photo"
                            />
                            <div
                                v-if="errors.photo"
                                class="text-red-500 text-sm mt-1"
                            >
                                {{ errors.photo[0] }}
                            </div>
                        </div>
                    </div>

                    <div class="flex items-center justify-end mt-4">
                        <Button
                            type="button"
                            variant="outline-primary"
                            class="mr-3"
                            :disabled="loading"
                            @click="closeModal"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            :disabled="loading"
                        >
                            {{ editMode ? "Update Produk" : "Simpan Produk" }}
                        </Button>
                    </div>
                </form>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
