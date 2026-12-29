<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class LightNovel extends Media
{
    public function __construct(
        string $title,
        int $year,
        float $score,
        array $genres,
        private int $volumes
    ) {
        parent::__construct($title, $year, $score, $genres);
    }

    public function getType(): string
    {
        return "Light Novel";
    }

    public function getAction(): string
    {
        return "Baca";
    }

    public function getExtraInfo(): string
    {
        return $this->volumes . " volume";
    }
}