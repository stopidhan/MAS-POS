<script setup>
import { onMounted, ref, computed } from "vue";

const props = defineProps({
    type: {
        type: String,
        default: "text",
    },
    modelValue: {
        type: [String, Number],
        default: "",
    },
    placeholder: {
        type: String,
        default: "",
    },
    required: {
        type: Boolean,
        default: false,
    },
    id: {
        type: String,
        default: "",
    },
    autofocus: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:modelValue"]);

const input = ref(null);
const inputValue = computed({
    get() {
        return props.modelValue;
    },
    set(value) {
        emit(
            "update:modelValue",
            props.type === "number" && value !== "" ? Number(value) : value
        );
    },
});

onMounted(() => {
    if (props.autofocus && input.value) {
        input.value.focus();
    }
});

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
    <input
        :id="id"
        :type="type"
        :value="inputValue"
        @input="inputValue = $event.target.value"
        :required="required"
        :placeholder="placeholder"
        class="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        ref="input"
        v-bind="$attrs"
    />
</template>
