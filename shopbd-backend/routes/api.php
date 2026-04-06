
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\CartController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\PaymentController;
use App\Http\Controllers\API\ReviewController;
use App\Http\Controllers\API\BannerController;
use App\Http\Controllers\API\CouponController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminCustomerController;
use App\Http\Controllers\Admin\AdminCouponController;
use App\Http\Controllers\Admin\AdminBannerController;
use App\Http\Controllers\Admin\AdminSettingController;

/* ── Public Routes ──────────────────────────────────────────── */
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login',    [AuthController::class, 'login']);
});

// Products
Route::get('products',           [ProductController::class, 'index']);
Route::get('products/featured',  [ProductController::class, 'featured']);
Route::get('products/flash-sale',[ProductController::class, 'flashSale']);
Route::get('products/search',    [ProductController::class, 'search']);
Route::get('products/{slug}',    [ProductController::class, 'show']);

// Categories
Route::get('categories',       [CategoryController::class, 'index']);
Route::get('categories/{slug}',[CategoryController::class, 'show']);

// Banners
Route::get('banners', [BannerController::class, 'index']);

// Reviews (public read)
Route::get('products/{product}/reviews', [ReviewController::class, 'index']);

// Order tracking (public)
Route::get('orders/track/{id}', [OrderController::class, 'track']);

/* ── Auth Required Routes ───────────────────────────────────── */
Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);

    // Cart
    Route::get('cart',         [CartController::class, 'index']);
    Route::post('cart/add',    [CartController::class, 'add']);
    Route::put('cart/{id}',    [CartController::class, 'update']);
    Route::delete('cart/{id}', [CartController::class, 'remove']);
    Route::delete('cart/clear',[CartController::class, 'clear']);
    Route::post('cart/coupon', [CartController::class, 'applyCoupon']);

    // Orders
    Route::post('orders',       [OrderController::class, 'store']);
    Route::get('orders',        [OrderController::class, 'index']);
    Route::get('orders/{id}',   [OrderController::class, 'show']);

    // Payment
    Route::post('payment/bkash/init',    [PaymentController::class, 'bkashInit']);
    Route::post('payment/bkash/callback',[PaymentController::class, 'bkashCallback']);
    Route::post('payment/nagad/init',    [PaymentController::class, 'nagadInit']);
    Route::post('payment/ssl/init',      [PaymentController::class, 'sslInit']);
    Route::post('payment/ssl/success',   [PaymentController::class, 'sslSuccess']);
    Route::post('payment/ssl/fail',      [PaymentController::class, 'sslFail']);

    // Reviews
    Route::post('reviews', [ReviewController::class, 'store']);

    // Profile
    Route::put('auth/profile', [AuthController::class, 'updateProfile']);
});

/* ── Admin Routes ───────────────────────────────────────────── */
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index']);

    // Products
    Route::get('products',                     [AdminProductController::class, 'index']);
    Route::post('products',                    [AdminProductController::class, 'store']);
    Route::put('products/{id}',                [AdminProductController::class, 'update']);
    Route::delete('products/{id}',             [AdminProductController::class, 'destroy']);
    Route::post('products/{id}/images',        [AdminProductController::class, 'uploadImage']);

    // Categories
    Route::get('categories',       [AdminCategoryController::class, 'index']);
    Route::post('categories',      [AdminCategoryController::class, 'store']);
    Route::put('categories/{id}',  [AdminCategoryController::class, 'update']);
    Route::delete('categories/{id}',[AdminCategoryController::class, 'destroy']);

    // Orders
    Route::get('orders',               [AdminOrderController::class, 'index']);
    Route::get('orders/{id}',          [AdminOrderController::class, 'show']);
    Route::put('orders/{id}/status',   [AdminOrderController::class, 'updateStatus']);

    // Customers
    Route::get('customers',            [AdminCustomerController::class, 'index']);
    Route::put('customers/{id}/toggle',[AdminCustomerController::class, 'toggleStatus']);

    // Coupons
    Route::get('coupons',       [AdminCouponController::class, 'index']);
    Route::post('coupons',      [AdminCouponController::class, 'store']);
    Route::delete('coupons/{id}',[AdminCouponController::class, 'destroy']);

    // Banners
    Route::get('banners',        [AdminBannerController::class, 'index']);
    Route::post('banners',       [AdminBannerController::class, 'store']);
    Route::delete('banners/{id}',[AdminBannerController::class, 'destroy']);

    // Settings
    Route::get('settings',  [AdminSettingController::class, 'index']);
    Route::post('settings', [AdminSettingController::class, 'store']);
});
