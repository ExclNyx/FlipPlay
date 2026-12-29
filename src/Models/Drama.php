<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class Drama extends Media
{
    public function __construct(
        string $title,
        int $year,
        float $score,
        array $genres,
        private int $episodes,
        private string $country
    ) {
        parent::__construct($title, $year, $score, $genres);
    }

    public function getType(): string
    {
        return "Drama";
    }

    public function getAction(): string
    {
        return "Tonton";
    }

    public function getExtraInfo(): string
    {
        return $this->episodes . " episode, asal " . $this->country;
    }
}