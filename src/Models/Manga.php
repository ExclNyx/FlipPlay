<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class Manga extends Media
{
    // $format: "Manga", "Manhwa", atau "Manhua" (sama seperti filter di api.js)
    public function __construct(
        string $title,
        int $year,
        float $score,
        array $genres,
        private int $chapters,
        private string $format = "Manga"
    ) {
        parent::__construct($title, $year, $score, $genres);
    }

    public function getType(): string
    {
        return $this->format;
    }

    public function getAction(): string
    {
        return "Baca";
    }

    public function getExtraInfo(): string
    {
        return $this->chapters . " chapter";
    }
}