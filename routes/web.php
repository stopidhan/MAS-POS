<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CashierController;

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('kasir.index')
        : redirect()->route('login');
});

Route::get('/kasir', function () {
    return Inertia::render('Kasir');
})->middleware(['auth', 'verified'])->name('kasir');

Route::get('/products', function () {
    return Inertia::render('Product');
})->middleware(['auth', 'verified'])->name('products');

Route::get('/categories', function () {
    return Inertia::render('Category');
})->middleware(['auth', 'verified'])->name('categories');

Route::get('/cart', function () {
    return Inertia::render('Cart');
})->middleware(['auth', 'verified'])->name('cart');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Cashier
    Route::get('/kasir', [CashierController::class, 'index'])->name('kasir.index');

    // Products
    Route::get('/products/list', [ProductController::class, 'index'])->name('products.index');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::patch('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

    // Categories
    Route::get('/categories/list', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::patch('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    // Cart
    Route::get('/cart/data', [CartController::class, 'show'])->name('cart.show');
    Route::post('/cart/items', [CartController::class, 'addItem'])->name('cart.items.add');
    Route::patch('/cart/items/{item}', [CartController::class, 'setQty'])->name('cart.items.qty');
    Route::delete('/cart/items/{item}', [CartController::class, 'removeItem'])->name('cart.items.remove');
    Route::post('/cart/clear', [CartController::class, 'clear'])->name('cart.clear');
    Route::post('/cart/discount', [CartController::class, 'setDiscount'])->name('cart.discount');
    Route::post('/cart/tax-rate', [CartController::class, 'setTaxRate'])->name('cart.tax');

    // Payment
    Route::post('/payment/success', function () {
    return Inertia::render('Payment', [
        'order' => request('order'),
        'date' => request('date'),
    ]);
})->middleware(['auth', 'verified'])->name('payment.success');
});

require __DIR__.'/auth.php';
