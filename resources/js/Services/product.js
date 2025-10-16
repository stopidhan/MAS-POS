import axios from "axios";
import { ref, inject } from "vue";
import { useToast } from "vue-toastification";

export const useProduct = (categories) => {
    const toast = useToast();
    const product = ref({
        category_id: "",
        name: "",
        price: "",
        photo: null,
    });
    const previewImage = ref(null);
    const productsList = ref([]);
    const editMode = ref(false);
    const editingId = ref(null);
    const errors = ref({});
    const loading = ref(false);
    const categoriesList = ref(categories || []);

    const fetchProducts = async () => {
        try {
            loading.value = true;
            const response = await axios.get(route("products.index"));
            productsList.value = response.data.data;
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            loading.value = false;
        }
    };

    const fetchCategories = async () => {
        if (categoriesList.value && categoriesList.value.length > 0) return;

        try {
            loading.value = true;
            const response = await axios.get(route("categories.index"));
            categoriesList.value = response.data;
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            loading.value = false;
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            product.value.photo = file;
            previewImage.value = URL.createObjectURL(file);
        }
    };

    const removePhoto = () => {
        product.value.photo = null;
        previewImage.value = null;

        const fileInput = document.getElementById("uploadFile1");
        if (fileInput) {
            fileInput.value = "";
        }
    };

    const resetForm = () => {
        product.value = {
            category_id: "",
            name: "",
            price: "",
            photo: null,
        };
        previewImage.value = null;
        editMode.value = false;
        editingId.value = null;
        errors.value = {};
    };

    const submitForm = async () => {
        try {
            loading.value = true;
            errors.value = {};

            const formData = new FormData();
            formData.append("name", product.value.name);
            formData.append("price", product.value.price);
            formData.append("category_id", product.value.category_id);

            if (product.value.photo) {
                formData.append("photo", product.value.photo);
            }

            let response;

            if (editMode.value) {
                response = await axios.post(
                    `/products/${editingId.value}`,
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                        params: {
                            _method: "PATCH",
                        },
                    }
                );
                toast.success("Produk berhasil diperbarui");
            } else {
                response = await axios.post("/products", formData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
                toast.success("Produk berhasil ditambahkan");
            }

            resetForm();
            fetchProducts();
        } catch (error) {
            if (
                error.response &&
                error.response.data &&
                error.response.data.errors
            ) {
                errors.value = error.response.data.errors;
            }
            console.error("Error submitting form:", error);
        } finally {
            loading.value = false;
        }
    };

    const editProduct = (item) => {
        editMode.value = true;
        editingId.value = item.id;

        product.value = {
            category_id: item.category_id,
            name: item.name,
            price: item.price,
            photo: null,
        };

        previewImage.value = item.photo_url;
    };

    const deleteProduct = async (id) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        try {
            loading.value = true;
            await axios.delete(`/products/${id}`);
            fetchProducts();
            toast.success("Produk berhasil dihapus");
        } catch (error) {
            console.error("Error deleting product:", error);
        } finally {
            loading.value = false;
        }
    };

    const cancelEdit = () => {
        resetForm();
    };

    return {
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
        resetForm,
        submitForm,
        editProduct,
        deleteProduct,
        cancelEdit,
    };
};
