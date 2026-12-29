<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class User
{
    private array $collection = [];

    public function __construct(private string $name)
    {
    }

    public function getName(): string
    {
        return $this->name;
    }

    // Mengembalikan pesan hasil, supaya index.php bisa menampilkannya
    public function addToCollection(Media $media): string
    {
        if (!$media->isAvailable()) {
            return "[GAGAL] " . $media->getTitle() . " sedang tidak tersedia.";
        }

        if (in_array($media, $this->collection, true)) {
            return "[GAGAL] " . $media->getTitle() . " sudah ada di koleksi.";
        }

        $this->collection[] = $media;

        return "[OK] " . $media->getTitle() . " ditambahkan ke koleksi.";
    }

    public function showCollection(): void
    {
        echo "Koleksi " . $this->name . PHP_EOL;

        if (count($this->collection) === 0) {
            echo "(koleksi masih kosong)" . PHP_EOL;
            return;
        }

        foreach ($this->collection as $i => $media) {
            echo ($i + 1) . ". [" . $media->getType() . "] "
                . $media->getTitle() . " - " . $media->getAction() . PHP_EOL;
        }
    }
}