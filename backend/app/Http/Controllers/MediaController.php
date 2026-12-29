<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;

/**
 * Endpoint PUBLIK (tanpa token): hanya baca katalog.
 * Operasi tulis ada di Creator\MediaController (Creator Studio).
 */
class MediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::query()
            ->search($request->query('search'))
            ->when($request->query('type'), function ($query, $type) {
                $query->where('type', $type);
            })
            ->withCount('users')
            ->orderBy('id')
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    public function show(Media $media)
    {
        $media->load('users')->loadCount('users');

        return new MediaResource($media);
    }
}
