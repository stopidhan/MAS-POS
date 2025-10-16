<script setup>
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout.vue";
import Button from "@/Components/Button.vue";
import Modal from "@/Components/Modal.vue";
import { Head } from "@inertiajs/vue3";
import InputField from "@/Components/InputField.vue";
import InputLabel from "@/Components/InputLabel.vue";
import InputError from "@/Components/InputError.vue";
import { onMounted, ref } from "vue";
import { useCategories } from "@/Services/category";

const {
    categories,
    isLoading,
    isEditing,
    errors,
    form,
    fetchCategories,
    openAddForm,
    openEditForm,
    cancelForm,
    handleSubmit,
    deleteCategory,
} = useCategories();

const showModal = ref(false);

const openModal = (isEdit = false, category = null) => {
    isEdit ? openEditForm(category) : openAddForm();
    showModal.value = true;
};

const closeModal = () => {
    showModal.value = false;
    cancelForm();
};

const submitForm = async () => {
    await handleSubmit();
    if (Object.keys(errors.value).length === 0) {
        showModal.value = false;
    }
};

onMounted(() => {
    fetchCategories();
});
</script>

<template>
    <Head title="Category" />

    <AuthenticatedLayout>
        <div class="py-6">
            <div class="mx-auto px-6">
                <div
                    class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6"
                >
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold text-gray-900">
                            Daftar Kategori
                        </h2>
                        <Button @click="openModal(false)" variant="primary"
                            >Tambah Kategori</Button
                        >
                    </div>

                    <!-- Category Form Modal -->
                    <Modal :show="showModal" @close="closeModal" max-width="md">
                        <div class="p-6">
                            <h3 class="text-lg font-semibold mb-4">
                                {{ isEditing ? "Edit" : "Tambah" }} Kategori
                            </h3>
                            <form @submit.prevent="submitForm">
                                <div class="mb-4">
                                    <InputLabel
                                        for="name"
                                        value="Nama Kategori"
                                    />
                                    <InputField
                                        id="name"
                                        type="text"
                                        v-model="form.name"
                                        placeholder="Masukkan nama kategori"
                                        required
                                        class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
                                    />
                                    <InputError
                                        :message="errors.name?.[0]"
                                        class="mt-2"
                                    />
                                </div>
                                <div class="grid grid-cols-2 gap-4 mt-6">
                                    <Button
                                        type="button"
                                        variant="outline-primary"
                                        class="w-full justify-center"
                                        @click="closeModal"
                                        >Batal</Button
                                    >
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        class="w-full justify-center"
                                    >
                                        {{ isEditing ? "Update" : "Tambah" }}
                                        Kategori
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </Modal>

                    <!-- Categories List -->
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th
                                        class="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider"
                                    >
                                        Nama Kategori
                                    </th>
                                    <th
                                        class="px-6 py-3 text-right text-xs text-gray-700 uppercase tracking-wider"
                                    >
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-200">
                                <tr v-if="isLoading">
                                    <td
                                        colspan="2"
                                        class="px-6 py-4 text-center"
                                    >
                                        <span class="text-sm text-gray-500"
                                            >Loading categories...</span
                                        >
                                    </td>
                                </tr>
                                <tr v-else-if="categories.length === 0">
                                    <td
                                        colspan="2"
                                        class="px-6 py-10 text-center"
                                    >
                                        <p class="text-gray-500 font-medium">
                                            Belum ada kategori
                                        </p>
                                    </td>
                                </tr>
                                <tr
                                    v-for="category in categories"
                                    :key="category.id"
                                >
                                    <td
                                        class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
                                    >
                                        {{ category.name }}
                                    </td>
                                    <td
                                        class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right space-x-2"
                                    >
                                        <Button
                                            @click="openModal(true, category)"
                                            size="sm"
                                            >Edit</Button
                                        >
                                        <Button
                                            @click="deleteCategory(category.id)"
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
    </AuthenticatedLayout>
</template>
