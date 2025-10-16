<script setup>
import { ref, watch } from "vue";

const props = defineProps({
    value: {
        type: String,
        default: "",
    },
    placeholder: {
        type: String,
        default: "Search...",
    },
});

const emit = defineEmits(["search"]);
const searchInput = ref(props.value);

// Watch for value changes from parent
watch(
    () => props.value,
    (newValue) => {
        searchInput.value = newValue;
    }
);

const handleInput = (event) => {
    searchInput.value = event.target.value;
};

const handleSearch = () => {
    emit("search", searchInput.value);
};

const handleKeyDown = (event) => {
    if (event.key === "Enter") {
        handleSearch();
    }
};
</script>

<template>
    <div class="relative">
        <div
            class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"
        >
            <svg
                class="w-4 h-4 text-gray-500 dark:text-gray-400"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 20 20"
            >
                <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
                />
            </svg>
        </div>
        <input
            :value="searchInput"
            @input="handleInput"
            @keydown="handleKeyDown"
            type="search"
            :placeholder="placeholder"
            class="block w-full p-4 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
        />
        <button
            @click="handleSearch"
            class="text-white absolute right-2.5 bottom-2.5 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2"
        >
            Search
        </button>
    </div>
</template>
