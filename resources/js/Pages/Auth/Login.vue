<script setup>
import Checkbox from "@/Components/Checkbox.vue";
import InputError from "@/Components/InputError.vue";
import InputLabel from "@/Components/InputLabel.vue";
import InputField from "@/Components/InputField.vue";
import ApplicationLogo from "@/Components/ApplicationLogo.vue";
import { Head, Link, useForm } from "@inertiajs/vue3";
import PrimaryButton from "@/Components/PrimaryButton.vue";

defineProps({
    canResetPassword: {
        type: Boolean,
    },
    status: {
        type: String,
    },
});

const form = useForm({
    email: "",
    password: "",
    remember: false,
});

const submit = () => {
    form.post(route("login"), {
        onFinish: () => form.reset("password"),
    });
};
</script>

<template>
    <Head title="Log in" />

    <!-- Status Message -->
    <div v-if="status" class="mb-4 text-sm font-medium text-green-600">
        {{ status }}
    </div>

    <!-- Logo positioned at the top right -->
    <div class="absolute right-20">
        <ApplicationLogo class="w-40 h-40 fill-current text-gray-700" />
    </div>

    <div
        class="flex min-h-screen bg-gray-100 px-10 py-10 sm:justify-center sm:pt-0"
    >
        <div
            class="flex flex-row mt-6 w-full overflow-hidden bg-white shadow-md rounded-lg"
        >
            <!-- Left side - Image -->
            <div class="w-3/5">
                <img
                    src="https://kelas-work.s3.ap-southeast-1.amazonaws.com/bucket-prod-98123hsandknaknd1u3/upload/files/img/blog_cover/blogcover-hzb655a087495a8b.webp"
                    alt="POS System"
                    class="h-full w-full object-cover"
                />
            </div>

            <!-- Right side - Login Form -->
            <div class="w-2/5 flex flex-col justify-center px-10 py-12">
                <div class="py-4 mb-4">
                    <h1 class="text-2xl font-bold text-gray-800 mb-2">
                        Selamat Datang di
                        <span class="text-blue-600">MASPOS</span>
                    </h1>
                    <p class="text-gray-600">
                        Masuk untuk mengelola bisnis Anda dengan mudah dan
                        efisien.
                        <span class="text-blue-600 font-medium">MASPOS</span>
                        menghadirkan solusi point-of-sale terbaik untuk
                        kemudahan operasional sehari-hari.
                    </p>
                </div>

                <form @submit.prevent="submit" class="space-y-6">
                    <div>
                        <InputLabel for="email" value="Email" />
                        <InputField
                            id="email"
                            type="email"
                            class="mt-1 block w-full"
                            v-model="form.email"
                            required
                            autofocus
                            autocomplete="username"
                        />
                        <InputError class="mt-2" :message="form.errors.email" />
                    </div>

                    <div>
                        <InputLabel for="password" value="Password" />
                        <InputField
                            id="password"
                            type="password"
                            class="mt-1 block w-full"
                            v-model="form.password"
                            required
                            autocomplete="current-password"
                        />
                        <InputError
                            class="mt-2"
                            :message="form.errors.password"
                        />
                    </div>

                    <div>
                        <PrimaryButton
                            class="w-full justify-center py-3"
                            :class="{ 'opacity-25': form.processing }"
                            :disabled="form.processing"
                        >
                            LOG IN
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
