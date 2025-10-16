<script setup>
import Button from "./Button.vue";
import { computed } from "vue";

const props = defineProps({
    product: {
        type: Object,
        required: true,
    },
});

const formatPrice = computed(() => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(props.product.price);
});

const imageUrl = computed(() => {
    return props.product.photo_path
        ? `/storage/${props.product.photo_path}`
        : "/img/placeholder-product.png";
});

const emits = defineEmits(["addToCart"]);

const addToCart = () => {
    emits("addToCart", props.product);
};
</script>

<template>
    <div
        class="w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700"
    >
        <div class="relative p-8 rounded-t-lg overflow-hidden">
            <img
                class="w-full text-white mx-auto h-48 object-contain"
                :src="imageUrl"
                :alt="product.name"
            />
        </div>
        <div class="px-5 pb-5 space-y-2">
            <div class="flex flex-col">
                <span class="text-lg font-semibold text-white">
                    {{ product.name }}
                </span>
                <span class="text-lg font-bold text-green-300">{{
                    formatPrice
                }}</span>
            </div>
            <div>
                <Button @click="addToCart" class="w-full justify-center"
                    >+ Keranjang</Button
                >
            </div>
        </div>
    </div>
</template>
