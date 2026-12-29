<?php

namespace App\Http\Controllers\Creator;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;

/**
 * Creator Studio: CRUD konten. Route dipasang di group auth:api + role:creator.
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

    public function store(StoreMediaRequest $request)
    {
        $data = Arr::except($request->validated(), ['cover_file']);

        if ($request->hasFile('cover_file')) {
            // Disk 'public' disebut eksplisit: default disk adalah local (private, tidak bisa diakses via URL).
            $data['cover_path'] = $request->file('cover_file')->store('covers', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    /**
     * Upload file harus lewat POST multipart + field _method=PUT (atau PATCH),
     * karena PHP tidak mem-parsing multipart pada request PUT/PATCH asli.
     */
    public function update(StoreMediaRequest $request, Media $media)
    {
        $data = Arr::except($request->validated(), ['cover_file']);

        if ($request->hasFile('cover_file')) {
            $newPath = $request->file('cover_file')->store('covers', 'public');

            if ($media->cover_path) {
                Storage::disk('public')->delete($media->cover_path);
            }

            $data['cover_path'] = $newPath;
        }

        $media->update($data);

        return new MediaResource($media);
    }

    public function destroy(Media $media)
    {
        if ($media->cover_path) {
            Storage::disk('public')->delete($media->cover_path);
        }

        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}
