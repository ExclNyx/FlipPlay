<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Creator\MediaController as CreatorMediaController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| PUBLIC: tanpa token
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

/*
|--------------------------------------------------------------------------
| PROTECTED: wajib token (auth:api)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {

    // Semua user yang login (user dan creator)
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    // Koleksi: hanya pemilik koleksi (dicek di UserController::ensureOwner)
    Route::get('/users/{user}/collection', [UserController::class, 'collection']);
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    // Khusus creator. Urutan middleware: auth:api dulu, baru role.
    Route::middleware('role:creator')->group(function () {
        Route::apiResource('users', UserController::class)->only(['index', 'show']);

        // Creator Studio: CRUD konten + upload cover
        Route::prefix('creator')->group(function () {
            Route::apiResource('media', CreatorMediaController::class)
                ->parameters(['media' => 'media'])
                ->names('creator.media');
        });
    });
});
