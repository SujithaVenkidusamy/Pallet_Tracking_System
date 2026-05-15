<?php

namespace App\Services\Masters;

use App\Repositories\Masters\PalletRepository;

class PalletService
{
    protected $repository;

    public function __construct(PalletRepository $repository)
    {
        $this->repository = $repository;
    }

    public function getAllPallets($filters = [])
    {
        return $this->repository->paginate(15, $filters);
    }

    public function createPallet(array $data)
    {
        return $this->repository->create($data);
    }

    public function updatePallet(int $id, array $data)
    {
        return $this->repository->update($id, $data);
    }

    public function deletePallet(int $id)
    {
        return $this->repository->delete($id);
    }
}
