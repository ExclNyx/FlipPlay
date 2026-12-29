<?php

declare(strict_types=1);

require_once 'src/Models/Media.php';
require_once 'src/Models/Anime.php';
require_once 'src/Models/Drama.php';
require_once 'src/Models/Manga.php';
require_once 'src/Models/LightNovel.php';
require_once 'src/Models/User.php';
require_once 'src/Services/Library.php';

use FlipPlay\Models\Anime;
use FlipPlay\Models\Drama;
use FlipPlay\Models\LightNovel;
use FlipPlay\Models\Manga;
use FlipPlay\Models\User;
use FlipPlay\Services\Library;

// Membaca satu baris input dari terminal
function ask(string $label): string
{
    echo $label . ": ";
    $line = fgets(STDIN);

    return $line === false ? "" : trim($line);
}

// Menu 1: membuat object Media dari input pengguna
function addMediaFromInput(Library $library): void
{
    echo "Jenis: 1) Anime  2) Drama  3) Manga/Manhwa/Manhua  4) Light Novel" . PHP_EOL;
    $type = ask("Pilih jenis (1-4)");

    if (!in_array($type, ["1", "2", "3", "4"], true)) {
        echo "[GAGAL] Jenis tidak valid." . PHP_EOL;
        return;
    }

    $title = ask("Judul");

    if ($title === "") {
        echo "[GAGAL] Judul tidak boleh kosong." . PHP_EOL;
        return;
    }

    $year   = (int) ask("Tahun");
    $score  = (float) ask("Skor (0-10)");
    $genres = array_map('trim', explode(",", ask("Genre (pisahkan dengan koma)")));

    $media = match ($type) {
        "1" => new Anime($title, $year, $score, $genres, (int) ask("Jumlah episode")),
        "2" => new Drama($title, $year, $score, $genres, (int) ask("Jumlah episode"), ask("Negara asal")),
        "3" => new Manga($title, $year, $score, $genres, (int) ask("Jumlah chapter"), ask("Format (Manga/Manhwa/Manhua)")),
        "4" => new LightNovel($title, $year, $score, $genres, (int) ask("Jumlah volume")),
    };

    $library->addMedia($media);
    echo "[OK] " . $title . " ditambahkan ke library." . PHP_EOL;
}

// Menu 6: memasukkan media ke koleksi pengguna
function addToCollectionFromInput(Library $library, User $user): void
{
    $media = $library->findByTitle(ask("Judul persis"));

    if ($media === null) {
        echo "[GAGAL] Media tidak ditemukan." . PHP_EOL;
        return;
    }

    echo $user->addToCollection($media) . PHP_EOL;
}

$library = new Library();

// Data awal supaya library tidak kosong
$library->addMedia(new Anime("Frieren: Beyond Journey's End", 2023, 9.3, ["Adventure", "Drama", "Fantasy"], 28));
$library->addMedia(new Anime("Jujutsu Kaisen", 2020, 8.6, ["Action", "Fantasy"], 24));
$library->addMedia(new Manga("Solo Leveling", 2018, 8.7, ["Action", "Adventure", "Fantasy"], 200, "Manhwa"));
$library->addMedia(new LightNovel("Sword Art Online", 2009, 7.5, ["Action", "Adventure", "Fantasy"], 27));

echo "=== FlipPlay - One Place for Every Story ===" . PHP_EOL;

$name = ask("Nama kamu");
$user = new User($name === "" ? "Guest" : $name);

$running = true;

while ($running) {
    echo PHP_EOL . "--- MENU (" . $user->getName() . ") ---" . PHP_EOL;
    echo "1. Tambah media" . PHP_EOL;
    echo "2. Daftar media tersedia" . PHP_EOL;
    echo "3. Cari judul" . PHP_EOL;
    echo "4. Detail media" . PHP_EOL;
    echo "5. Filter aura (energy/melancholy/fantasy)" . PHP_EOL;
    echo "6. Tambah ke koleksi" . PHP_EOL;
    echo "7. Lihat koleksi" . PHP_EOL;
    echo "0. Keluar" . PHP_EOL;

    $choice = ask("Pilih menu");
    echo PHP_EOL;

    match ($choice) {
        "1" => addMediaFromInput($library),
        "2" => $library->printList($library->getAvailableMedia()),
        "3" => $library->printList($library->searchByTitle(ask("Kata kunci"))),
        "4" => $library->showDetail(ask("Judul persis")),
        "5" => $library->printList($library->filterByAura(strtolower(ask("Aura")))),
        "6" => addToCollectionFromInput($library, $user),
        "7" => $user->showCollection(),
        "0" => $running = false,
        default => print("Menu tidak dikenal." . PHP_EOL),
    };
}

echo "Sampai jumpa, " . $user->getName() . "!" . PHP_EOL;