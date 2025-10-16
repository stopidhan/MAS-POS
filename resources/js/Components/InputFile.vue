<script setup>
import { ref, watch } from "vue";

const props = defineProps({
    selectedFile: Object,
    previewImage: String,
});

const emit = defineEmits(["change", "remove"]);

const fileName = ref("");

watch(
    () => props.selectedFile,
    (newVal) => {
        if (newVal) {
            fileName.value = newVal.name;
        } else {
            fileName.value = "";
        }
    },
    { immediate: true }
);

const handleFileChange = (e) => {
    emit("change", e);
    if (e.target.files[0]) {
        fileName.value = e.target.files[0].name;
    }
};

const removeFile = () => {
    fileName.value = "";
    emit("remove");
};
</script>

<template>
    <div>
        <!-- When no file is selected -->
        <label
            v-if="!fileName"
            for="uploadFile1"
            class="bg-white text-center rounded w-full max-w-sm min-h-[180px] py-4 px-4 flex flex-col items-center justify-center cursor-pointer border-2 border-gray-300 mx-auto"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-10 mb-6 fill-slate-400"
                viewBox="0 0 24 24"
            >
                <path
                    d="M22 13a1 1 0 0 0-1 1v4.213A2.79 2.79 0 0 1 18.213 21H5.787A2.79 2.79 0 0 1 3 18.213V14a1 1 0 0 0-2 0v4.213A4.792 4.792 0 0 0 5.787 23h12.426A4.792 4.792 0 0 0 23 18.213V14a1 1 0 0 0-1-1Z"
                    data-original="#000000"
                />
                <path
                    d="M6.707 8.707 11 4.414V17a1 1 0 0 0 2 0V4.414l4.293 4.293a1 1 0 0 0 1.414-1.414l-6-6a1 1 0 0 0-1.414 0l-6 6a1 1 0 0 0 1.414 1.414Z"
                    data-original="#000000"
                />
            </svg>
            <p class="text-slate-400 font-semibold text-sm">
                Drag & Drop or
                <span class="text-[#007bff]">Choose file</span> to upload
            </p>
            <input
                type="file"
                id="uploadFile1"
                class="hidden"
                accept="image/*"
                @change="handleFileChange"
            />
            <p class="text-xs text-slate-400 mt-2">
                Only JPG, PNG, JPEG format allowed. Max size of 2MB
            </p>
        </label>

        <!-- When file is selected -->
        <div
            v-else
            class="bg-white rounded w-full py-4 px-4 flex items-center justify-between border-2 border-gray-300"
        >
            <div class="flex items-center">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-6 w-6 text-blue-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                    />
                </svg>
                <span class="text-gray-700 truncate max-w-xs">{{
                    fileName
                }}</span>
            </div>
            <button
                type="button"
                @click="removeFile"
                class="text-gray-400 hover:text-red-500 focus:outline-none"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path
                        fill-rule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clip-rule="evenodd"
                    />
                </svg>
            </button>
        </div>
        <input
            v-if="fileName"
            type="file"
            id="uploadFile1"
            class="hidden"
            accept="image/*"
            @change="handleFileChange"
        />
    </div>
</template>
