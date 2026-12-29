<?php

declare(strict_types=1);

namespace FlipPlay\Services;

use FlipPlay\Models\Media;

class Library
{
    // Konstanta class: diakses dengan self:: (sama seperti filter "Aura" di api.js)
    private const AURA_GENRES = [
        "energy"     => ["Action", "Adventure"],
        "melancholy" => ["Drama", "Psychological", "Tragedy"],
        "fantasy"    => ["Fantasy"],
    ];

    private array $mediaList = [];

    public function addMedia(Media $media): void
    {
        $this->mediaList[] = $media;
    }

    public function getAvailableMedia(): array
    {
        return array_values(
            array_filter($this->mediaList, fn(Media $m): bool => $m->isAvailable())
        );
    }

    public function searchByTitle(string $keyword): array
    {
        $keyword = strtolower(trim($keyword));

        return array_values(
            array_filter(
                $this->mediaList,
                fn(Media $m): bool => str_contains(strtolower($m->getTitle()), $keyword)
            )
        );
    }

    // ?Media = boleh mengembalikan Media atau null (kalau tidak ketemu)
    public function findByTitle(string $title): ?Media
    {
        foreach ($this->mediaList as $media) {
            if (strtolower($media->getTitle()) === strtolower($title)) {
                return $media;
            }
        }

        return null;
    }

    public function filterByAura(string $aura): array
    {
        $genres = self::AURA_GENRES[$aura] ?? [];

        return array_values(
            array_filter($this->mediaList, function (Media $media) use ($genres): bool {
                foreach ($genres as $genre) {
                    if ($media->hasGenre($genre)) {
                        return true;
                    }
                }
                return false;
            })
        );
    }

    public function printList(array $items): void
    {
        if (count($items) === 0) {
            echo "(tidak ada hasil)" . PHP_EOL;
            return;
        }

        foreach ($items as $i => $media) {
            $status = $media->isAvailable() ? "Tersedia" : "Tidak tersedia";

            echo ($i + 1) . ". [" . $media->getType() . "] "
                . $media->getTitle() . " - " . $status . PHP_EOL;
        }
    }

    public function showDetail(string $title): void
    {
        $media = $this->findByTitle($title);

        if ($media === null) {
            echo "Media \"" . $title . "\" tidak ditemukan." . PHP_EOL;
            return;
        }

        echo $media->getDetail() . PHP_EOL;
    }
}