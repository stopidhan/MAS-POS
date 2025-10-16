import axios from "axios";
import { ref } from "vue";
import { useToast } from "vue-toastification";

export const useCategories = () => {
    const toast = useToast();
    const categories = ref([]);
    const isLoading = ref(true);
    const isEditing = ref(false);
    const editingId = ref(null);
    const errors = ref({});
    const form = ref({ name: "" });

    const fetchCategories = async () => {
        isLoading.value = true;
        try {
            const response = await axios.get(route("categories.index"));
            categories.value = response.data;
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            isLoading.value = false;
        }
    };

    const openAddForm = () => {
        form.value.name = "";
        isEditing.value = false;
        editingId.value = null;
        errors.value = {};
    };

    const openEditForm = (category) => {
        form.value.name = category.name;
        isEditing.value = true;
        editingId.value = category.id;
        errors.value = {};
    };

    const cancelForm = () => {
        form.value.name = "";
        errors.value = {};
    };

    const storeCategory = async () => {
        try {
            await axios.post(route("categories.store"), form.value);
            fetchCategories();
            form.value.name = "";
            errors.value = {};
            toast.success("Kategori berhasil ditambahkan");
            return true;
        } catch (error) {
            if (error.response?.data?.errors) {
                errors.value = error.response.data.errors;
            }
            if (
                error.response.data.errors.name &&
                error.response.data.errors.name.includes("already been taken")
            ) {
                toast.error("Kategori dengan nama yang sama sudah ada");
            } else {
                toast.error("Gagal menambahkan kategori");
            }
            return false;
        }
    };

    const updateCategory = async () => {
        try {
            await axios.patch(
                route("categories.update", { category: editingId.value }),
                form.value
            );
            fetchCategories();
            form.value.name = "";
            isEditing.value = false;
            editingId.value = null;
            errors.value = {};
            return true;
        } catch (error) {
            if (error.response?.data?.errors) {
                errors.value = error.response.data.errors;
            }
            if (
                error.response.data.errors.name &&
                error.response.data.errors.name.includes("already been taken")
            ) {
                toast.error("Kategori dengan nama yang sama sudah ada");
            } else {
                toast.error("Gagal memperbarui kategori");
            }
            return false;
        }
    };

    const deleteCategory = async (id) => {
        if (!confirm("Are you sure you want to delete this category?")) return;
        try {
            await axios.delete(route("categories.destroy", { category: id }));
            fetchCategories();
            toast.success("Kategori berhasil dihapus");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    "This category cannot be deleted because it has associated products."
            );
        }
    };

    const handleSubmit = () => {
        return isEditing.value ? updateCategory() : storeCategory();
    };

    return {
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
    };
};
