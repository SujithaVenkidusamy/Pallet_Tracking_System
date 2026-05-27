<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Pallet;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PalletTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Seed the database to create roles, locations, and users
        $this->seed();
    }

    public function test_cannot_create_pallet_without_required_new_fields(): void
    {
        $user = User::first();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/pallets', [
            'pallet_code' => 'PLT-TEST-1',
            'pallet_name' => 'Test Pallet Missing Fields',
            'status' => 1
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['no_of_bins', 'no_of_inserts', 'no_of_pad', 'no_of_top']);
    }

    public function test_can_create_pallet_with_valid_counts(): void
    {
        $user = User::first();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/pallets', [
            'pallet_code' => 'PLT-TEST-2',
            'pallet_name' => 'Test Pallet Valid',
            'status' => 1,
            'no_of_bins' => 10,
            'no_of_inserts' => 5,
            'no_of_pad' => 3,
            'no_of_top' => 1
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'pallet_code' => 'PLT-TEST-2',
                    'pallet_name' => 'Test Pallet Valid',
                    'no_of_bins' => 10,
                    'no_of_inserts' => 5,
                    'no_of_pad' => 3,
                    'no_of_top' => 1
                ]
            ]);

        $this->assertDatabaseHas('pallets', [
            'pallet_code' => 'PLT-TEST-2',
            'no_of_bins' => 10,
            'no_of_inserts' => 5,
            'no_of_pad' => 3,
            'no_of_top' => 1
        ]);
    }

    public function test_can_update_pallet_counts(): void
    {
        $user = User::first();
        Sanctum::actingAs($user);

        $pallet = Pallet::first();

        $response = $this->putJson("/api/pallets/{$pallet->id}", [
            'pallet_code' => $pallet->pallet_code,
            'pallet_name' => 'Updated Pallet Name',
            'status' => $pallet->status,
            'no_of_bins' => 15,
            'no_of_inserts' => 8,
            'no_of_pad' => 6,
            'no_of_top' => 3
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $pallet->id,
                    'pallet_name' => 'Updated Pallet Name',
                    'no_of_bins' => 15,
                    'no_of_inserts' => 8,
                    'no_of_pad' => 6,
                    'no_of_top' => 3
                ]
            ]);

        $this->assertDatabaseHas('pallets', [
            'id' => $pallet->id,
            'pallet_name' => 'Updated Pallet Name',
            'no_of_bins' => 15,
            'no_of_inserts' => 8,
            'no_of_pad' => 6,
            'no_of_top' => 3
        ]);
    }
}
