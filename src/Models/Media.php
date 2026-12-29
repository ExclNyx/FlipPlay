<?php

declare(strict_types=1);

namespace FlipPlay\Models;

// Parent class: semua jenis konten FlipPlay mewarisi class ini
class Media
{
    private float $score = 0.0;
    private bool $available = true;

    // Constructor property promotion: title, year, genres langsung jadi property
    public function __construct(
        private string $title,
        private int $year,
        float $score,
        private array $genres
    ) {
        $this->setScore($score); // lewat setter supaya skor divalidasi
    }

    // ---------- Getter (data private dibaca lewat method) ----------
    public function getTitle(): string
    {
        return $this->title;
    }

    public function getScore(): float
    {
        return $this->score;
    }

    public function isAvailable(): bool
    {
        return $this->available;
    }

    public function hasGenre(string $genre): bool
    {
        return in_array($genre, $this->genres, true);
    }

    // ---------- Setter dengan validasi (encapsulation) ----------
    public function setScore(float $score): void
    {
        if ($score >= 0 && $score <= 10) {
            $this->score = $score;
        }
    }

    public function setAvailable(bool $available): void
    {
        $this->available = $available;
    }

    // ---------- Method yang akan di-override child class (polymorphism) ----------
    public function getType(): string
    {
        return "Media";
    }

    public function getAction(): string
    {
        return "Buka";
    }

    public function getExtraInfo(): string
    {
        return "-";
    }

    // Method umum: dipakai semua child, memanggil method yang di-override
    public function getDetail(): string
    {
        $lines = [
            "[" . $this->getType() . "] " . $this->title . " (" . $this->year . ")",
            "Skor   : " . number_format($this->score, 1) . "/10",
            "Genre  : " . implode(", ", $this->genres),
            "Status : " . ($this->available ? "Tersedia" : "Tidak tersedia"),
            "Info   : " . $this->getExtraInfo(),
            "Aksi   : " . $this->getAction(),
        ];

        return implode(PHP_EOL, $lines);
    }
}