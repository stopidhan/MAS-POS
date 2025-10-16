<template>
    <button
        :type="type"
        :disabled="disabled"
        :class="[baseClasses, sizeClasses, variantClasses, disabledClasses]"
    >
        <slot />
    </button>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
    variant: {
        type: String,
        default: "primary",
        validator: (v) =>
            ["primary", "outline-primary", "danger", "outline-danger"].includes(
                v
            ),
    },
    size: {
        type: String,
        default: "md",
        validator: (v) => ["sm", "md", "lg"].includes(v),
    },
    type: {
        type: String,
        default: "button",
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});

const baseClasses =
    "inline-flex items-center rounded-md font-semibold tracking-widest transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2";

const sizeClasses = computed(() => {
    switch (props.size) {
        case "sm":
            return "px-1.5 py-1.5 text-xs";
        case "lg":
            return "px-3 py-3 text-base";
        case "md":
        default:
            return "px-2.5 py-2.5 text-sm";
    }
});

const variantClasses = computed(() => {
    switch (props.variant) {
        case "primary":
            return "border border-transparent text-white bg-[#2C59E5] hover:bg-[#5176E6] ";
        case "outline-primary":
            return "border border-[#2C59E5] text-[#2C59E5] bg-transparent hover:bg-[#2C59E5] hover:text-white focus:ring-[#2C59E5]";
        case "danger":
            return "border border-transparent text-white bg-red-600 hover:bg-red-700 focus:bg-red-700 active:bg-red-800 focus:ring-red-500";
        case "outline-danger":
            return "border border-red-600 text-red-600 bg-transparent hover:bg-red-600 hover:text-white focus:ring-red-500";
        default:
            return "";
    }
});

const disabledClasses = computed(() =>
    props.disabled ? "opacity-50 cursor-not-allowed" : ""
);
</script>
