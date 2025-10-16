<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'category_id' => Category::inRandomOrder()->value('id') ?? Category::factory(),
            'name' => ucfirst(fake()->words(3, true)),
            'price' => fake()->randomFloat(2, 1, 1000),
            'image' => null, // placeholder; upload akan mengisi field ini
        ];
    }
}
