<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        // Role tidak dibaca dari request. Nilai default 'user' berasal dari migration.
        // Password otomatis di-hash oleh cast 'hashed' pada model User.
        $user = User::create($request->safe()->only(['name', 'email', 'password']))->refresh();

        return response()->json([
            'message' => 'Registrasi berhasil',
            'user' => (new UserResource($user))->resolve(),
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $token = auth('api')->attempt($request->only('email', 'password'));

        if (! $token) {
            return response()->json(['message' => 'Email atau password salah'], 401);
        }

        return response()->json([
            'message' => 'Login berhasil',
            'user' => (new UserResource(auth('api')->user()))->resolve(),
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
        ]);
    }

    public function me()
    {
        return response()->json([
            'user' => (new UserResource(auth('api')->user()))->resolve(),
        ], 200);
    }

    public function logout()
    {
        // Token dimasukkan ke blacklist sehingga tidak bisa dipakai lagi.
        auth('api')->logout();

        return response()->json(['message' => 'Logout berhasil']);
    }
}
