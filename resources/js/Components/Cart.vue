<script setup>
import Button from "@/Components/Button.vue";
import { Link, router } from "@inertiajs/vue3";
import { useCart } from "@/Services/cart.js";
import { watch, computed } from "vue";
import { useToast } from "vue-toastification";

const emit = defineEmits(["close"]);
const props = defineProps({
    open: { type: Boolean, default: false },
});

const {
    cart,
    loading,
    error,
    fetchCart,
    decreaseQty,
    increaseQty,
    removeItem,
    clearCart,
    formatPrice,
    calculateSubtotal,
    calculateDiscount,
    calculateTax,
    calculateTotal,
    processPayment,
} = useCart();

const toast = useToast();

// Computed properties for accurate calculations
const subtotal = computed(() => calculateSubtotal());
const discount = computed(() => calculateDiscount());
const tax = computed(() => calculateTax());
const total = computed(() => calculateTotal());
const taxRate = computed(() => cart.value?.tax_rate || 0);

// Fetch cart data when component mounts or when cart is opened
watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            fetchCart();
        }
    },
    { immediate: true }
);

const handleRemoveItem = async (item) => {
    await removeItem(item.id);
};

const handleClearCart = async () => {
    await clearCart();
    toast.success("Cart cleared");
};

const handleCheckout = async () => {
    try {
        loading.value = true;

        // Process the payment first
        const paymentResult = await processPayment();

        // Close the cart modal
        emit("close");

        toast.success("Payment successful!");

        // Redirect to payment success page with order data
        router.visit(route("payment.success"), {
            method: "post",
            data: {
                order: paymentResult,
                date: new Date().toISOString(),
            },
        });
    } catch (err) {
        console.error("Payment error:", err);
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <div
        class="fixed inset-0 z-[1000]"
        :class="props.open ? 'pointer-events-auto' : 'pointer-events-none'"
        :aria-hidden="!props.open"
    >
        <!-- Backdrop fade -->
        <Transition
            appear
            enter-active-class="transition-opacity duration-200"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition-opacity duration-200"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div
                v-show="props.open"
                class="fixed inset-0 bg-[rgba(0,0,0,0.5)]"
                @click="emit('close')"
            />
        </Transition>
        <Transition
            appear
            enter-active-class="transform transition ease-out duration-300"
            enter-from-class="translate-x-full"
            enter-to-class="translate-x-0"
            leave-active-class="transform transition ease-in duration-200"
            leave-from-class="translate-x-0"
            leave-to-class="translate-x-full"
        >
            <div
                v-show="props.open"
                class="absolute right-0 top-0 w-full max-w-lg h-full bg-white shadow-lg"
            >
                <div class="overflow-auto p-6 h-[calc(100vh-124px)]">
                    <div class="flex items-center gap-4">
                        <h3 class="text-xl text-slate-900 font-semibold flex-1">
                            Shopping cart
                        </h3>
                        <svg
                            @click="emit('close')"
                            xmlns="http://www.w3.org/2000/svg"
                            class="w-4 ml-2 cursor-pointer shrink-0 fill-black hover:fill-red-500"
                            viewBox="0 0 320.591 320.591"
                        >
                            <path
                                d="M30.391 318.583a30.37 30.37 0 0 1-21.56-7.288c-11.774-11.844-11.774-30.973 0-42.817L266.643 10.665c12.246-11.459 31.462-10.822 42.921 1.424 10.362 11.074 10.966 28.095 1.414 39.875L51.647 311.295a30.366 30.366 0 0 1-21.256 7.288z"
                            />
                            <path
                                d="M287.9 318.583a30.37 30.37 0 0 1-21.257-8.806L8.83 51.963C-2.078 39.225-.595 20.055 12.143 9.146c11.369-9.736 28.136-9.736 39.504 0l259.331 257.813c12.243 11.462 12.876 30.679 1.414 42.922-.456.487-.927.958-1.414 1.414a30.368 30.368 0 0 1-23.078 7.288z"
                            />
                        </svg>
                    </div>

                    <div v-if="loading" class="text-center py-12">
                        <p class="text-gray-500">Loading cart data...</p>
                    </div>

                    <div v-else-if="error" class="text-center py-12">
                        <p class="text-red-500">{{ error }}</p>
                        <Button @click="fetchCart" class="mt-4">Retry</Button>
                    </div>

                    <div
                        v-else-if="!cart?.items?.length"
                        class="text-center py-12"
                    >
                        <p class="text-gray-500">Your cart is empty</p>
                    </div>

                    <div v-else class="space-y-4 mt-12">
                        <div
                            v-for="item in cart.items"
                            :key="item.id"
                            class="grid sm:grid-cols-3 items-start gap-4"
                        >
                            <div class="sm:col-span-2 flex items-start gap-4">
                                <div
                                    class="w-28 h-28 max-sm:w-24 max-sm:h-24 shrink-0 bg-gray-100 p-2 rounded-md"
                                >
                                    <img
                                        :src="
                                            item.product.photo_path
                                                ? `/storage/${item.product.photo_path}`
                                                : '/img/placeholder-product.png'
                                        "
                                        class="w-full h-full object-contain"
                                        :alt="item.product.name"
                                    />
                                </div>
                                <div class="flex flex-col">
                                    <h3
                                        class="text-[15px] font-semibold text-slate-900"
                                    >
                                        {{ item.product.name }}
                                    </h3>
                                    <button
                                        type="button"
                                        @click="handleRemoveItem(item)"
                                        class="mt-6 font-medium text-red-600 text-xs cursor-pointer flex items-center gap-2 shrink-0"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            class="w-4 fill-current inline"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                d="M19 7a1 1 0 0 0-1 1v11.191A1.92 1.92 0 0 1 15.99 21H8.01A1.92 1.92 0 0 1 6 19.191V8a1 1 0 0 0-2 0v11.191A3.918 3.918 0 0 0 8.01 23h7.98A3.918 3.918 0 0 0 20 19.191V8a1 1 0 0 0-1-1Zm1-3h-4V2a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v2H4a1 1 0 0 0 0 2h16a1 1 0 0 0 0-2ZM10 4V3h4v1Z"
                                                data-original="#000000"
                                            ></path>
                                            <path
                                                d="M11 17v-7a1 1 0 0 0-2 0v7a1 1 0 0 0 2 0Zm4 0v-7a1 1 0 0 0-2 0v7a1 1 0 0 0 2 0Z"
                                                data-original="#000000"
                                            ></path>
                                        </svg>
                                        REMOVE
                                    </button>
                                </div>
                            </div>
                            <div
                                class="sm:ml-auto max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-6"
                            >
                                <h4
                                    class="text-[15px] font-semibold text-slate-900"
                                >
                                    {{ formatPrice(item.line_total) }}
                                </h4>
                                <div
                                    class="flex items-center px-2.5 py-1.5 border border-gray-300 text-slate-900 text-xs font-medium rounded-md sm:mt-6"
                                >
                                    <span
                                        @click="decreaseQty(item)"
                                        class="cursor-pointer"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            class="w-2.5 fill-current"
                                            viewBox="0 0 124 124"
                                        >
                                            <path
                                                d="M112 50H12C5.4 50 0 55.4 0 62s5.4 12 12 12h100c6.6 0 12-5.4 12-12s-5.4-12-12-12z"
                                                data-original="#000000"
                                            ></path>
                                        </svg>
                                    </span>
                                    <span class="mx-3">{{ item.qty }}</span>
                                    <span
                                        @click="increaseQty(item)"
                                        class="cursor-pointer"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            class="w-2.5 fill-current"
                                            viewBox="0 0 42 42"
                                        >
                                            <path
                                                d="M37.059 16H26V4.941C26 2.224 23.718 0 21 0s-5 2.224-5 4.941V16H4.941C2.224 16 0 18.282 0 21s2.224 5 4.941 5H16v11.059C16 39.776 18.282 42 21 42s5-2.224 5-4.941V26h11.059C39.776 26 42 23.718 42 21s-2.224-5-4.941-5z"
                                                data-original="#000000"
                                            ></path>
                                        </svg>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    class="p-4 absolute bottom-0 w-full border-t border-gray-300 bg-white"
                    v-if="cart?.items?.length"
                >
                    <ul class="text-slate-900 divide-y space-y-2">
                        <li class="flex flex-wrap gap-4 text-base">
                            Subtotal
                            <span class="ml-auto">{{
                                formatPrice(subtotal)
                            }}</span>
                        </li>
                        <li
                            v-if="discount > 0"
                            class="flex flex-wrap gap-4 text-base pt-2"
                        >
                            Discount
                            <span class="ml-auto text-red-500"
                                >-{{ formatPrice(discount) }}</span
                            >
                        </li>
                        <li
                            v-if="tax > 0"
                            class="flex flex-wrap gap-4 text-base pt-2"
                        >
                            Tax ({{ taxRate }}%)
                            <span class="ml-auto">{{ formatPrice(tax) }}</span>
                        </li>
                        <li
                            class="flex flex-wrap gap-4 text-base font-semibold pt-2"
                        >
                            Total
                            <span class="ml-auto">{{
                                formatPrice(total)
                            }}</span>
                        </li>
                    </ul>
                    <div class="flex gap-2 mt-6">
                        <Button
                            type="button"
                            variant="danger"
                            @click="handleClearCart"
                            class="px-4 py-2.5 w-1/4 rounded-lg tracking-wide cursor-pointer justify-center"
                        >
                            Clear
                        </Button>
                        <Button
                            type="button"
                            @click="handleCheckout"
                            class="px-4 py-2.5 w-3/4 rounded-lg tracking-wide cursor-pointer justify-center"
                            :disabled="loading"
                        >
                            {{ loading ? "Processing..." : "Checkout" }}
                        </Button>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>
