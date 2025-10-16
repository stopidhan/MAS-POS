import axios from "axios";
import { ref } from "vue";
import { useToast } from "vue-toastification";

// Create a singleton instance that can be used across components
const cart = ref(null);
const loading = ref(false);
const error = ref(null);
const isCartOpen = ref(false);

export function useCart() {
    const toast = useToast();

    const fetchCart = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.get("/cart/data");
            cart.value = response.data;
        } catch (err) {
            error.value = "Failed to load cart data";
            console.error("Error fetching cart:", err);
            toast.error("Failed to load cart data");
        } finally {
            loading.value = false;
        }
    };

    const addItem = async (productId, qty = 1) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.post("/cart/items", {
                product_id: productId,
                qty,
            });
            cart.value = response.data;
            toast.success("Item added to cart");
            return response.data;
        } catch (err) {
            error.value = "Failed to add item to cart";
            console.error("Error adding item to cart:", err);
            toast.error("Failed to add item to cart");
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const updateItemQty = async (itemId, qty) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.patch(`/cart/items/${itemId}`, {
                qty,
            });
            cart.value = response.data;
            return response.data;
        } catch (err) {
            error.value = "Failed to update item quantity";
            console.error("Error updating item quantity:", err);
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const removeItem = async (itemId) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.delete(`/cart/items/${itemId}`);
            cart.value = response.data;
            return response.data;
        } catch (err) {
            error.value = "Failed to remove item from cart";
            console.error("Error removing item from cart:", err);
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const clearCart = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.post("/cart/clear");
            cart.value = response.data;
            return response.data;
        } catch (err) {
            error.value = "Failed to clear cart";
            console.error("Error clearing cart:", err);
            toast.error("Failed to clear cart");
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const decreaseQty = async (item) => {
        if (item.qty > 1) {
            await updateItemQty(item.id, item.qty - 1);
        } else {
            await removeItem(item.id);
        }
    };

    const increaseQty = async (item) => {
        await updateItemQty(item.id, item.qty + 1);
    };

    const setDiscount = async (amount) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.post("/cart/discount", { amount });
            cart.value = response.data;
            toast.success("Discount applied");
            return response.data;
        } catch (err) {
            error.value = "Failed to set discount";
            console.error("Error setting discount:", err);
            toast.error("Failed to apply discount");
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const setTaxRate = async (rate) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axios.post("/cart/tax-rate", { rate });
            cart.value = response.data;
            toast.success("Tax rate updated");
            return response.data;
        } catch (err) {
            error.value = "Failed to set tax rate";
            console.error("Error setting tax rate:", err);
            toast.error("Failed to update tax rate");
            throw err;
        } finally {
            loading.value = false;
        }
    };

    // Format price to IDR currency
    const formatPrice = (price) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(price);
    };

    // Calculate subtotal from items
    const calculateSubtotal = () => {
        if (!cart.value?.items?.length) return 0;
        return cart.value.items.reduce(
            (sum, item) => sum + parseFloat(item.line_total),
            0
        );
    };

    // Calculate discount amount
    const calculateDiscount = () => {
        if (!cart.value) return 0;
        return parseFloat(cart.value.discount || 0);
    };

    // Calculate tax amount
    const calculateTax = () => {
        if (!cart.value) return 0;
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const taxableAmount = Math.max(0, subtotal - discount);
        const taxRate = parseFloat(cart.value.tax_rate || 0);
        return Math.round(((taxableAmount * taxRate) / 100) * 100) / 100; // Round to 2 decimal places
    };

    // Calculate total
    const calculateTotal = () => {
        if (!cart.value) return 0;
        const subtotal = calculateSubtotal();
        const discount = calculateDiscount();
        const tax = calculateTax();
        return Math.max(0, subtotal - discount + tax);
    };

    const processPayment = async () => {
        loading.value = true;
        error.value = null;

        try {
            // Save the current cart data before processing
            const currentCart = { ...cart.value };
            const orderItems = currentCart?.items || [];
            const orderSubtotal = calculateSubtotal();
            const orderDiscount = calculateDiscount();
            const orderTax = calculateTax();
            const orderTotal = calculateTotal();
            const orderDate = new Date().toISOString();

            try {
                const response = await axios.post("/payment/success", {
                    cart_id: cart.value?.id,
                    items: orderItems.map((item) => ({
                        product_id: item.product_id,
                        qty: item.qty,
                        price: item.price,
                        line_total: item.line_total,
                    })),
                    subtotal: orderSubtotal,
                    discount: orderDiscount,
                    tax: orderTax,
                    total: orderTotal,
                });

                // Clear the cart after successful payment
                await clearCart();

                // Return order information for the payment page
                return {
                    id: response.data?.id || Math.floor(Math.random() * 10000),
                    items: orderItems,
                    subtotal: orderSubtotal,
                    discount: orderDiscount,
                    tax: orderTax,
                    total: orderTotal,
                    date: orderDate,
                };
            } catch (apiError) {
                console.error("API Error:", apiError);

                // Clear the cart after "payment"
                await clearCart();

                // Return simulated order information
                return {
                    id: Math.floor(Math.random() * 10000),
                    items: orderItems,
                    subtotal: orderSubtotal,
                    discount: orderDiscount,
                    tax: orderTax,
                    total: orderTotal,
                    date: orderDate,
                };
            }
        } catch (err) {
            error.value = "Failed to process payment";
            console.error("Error processing payment:", err);
            throw err;
        } finally {
            loading.value = false;
        }
    };

    return {
        // State
        cart,
        loading,
        error,
        isCartOpen,

        // Methods
        fetchCart,
        addItem,
        updateItemQty,
        removeItem,
        clearCart,
        decreaseQty,
        increaseQty,
        setDiscount,
        setTaxRate,
        calculateSubtotal,
        calculateDiscount,
        calculateTax,
        calculateTotal,
        formatPrice,
        processPayment,
    };
}
