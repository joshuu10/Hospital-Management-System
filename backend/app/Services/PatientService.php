<?php

namespace App\Services;

use App\Models\Patient;
use App\Repositories\PatientRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Auth;

class PatientService
{
    public function __construct(
        protected PatientRepository $repository
    ) {}

    public function list(int $perPage = 15, ?string $search = null): LengthAwarePaginator
    {
        return $this->repository->paginate($perPage, $search);
    }

    public function search(string $query): Collection
    {
        return $this->repository->search($query);
    }

    public function get(int $id): ?Patient
    {
        return $this->repository->find($id);
    }

    public function create(array $data): Patient
    {
        $data['hospital_id'] = Auth::user()->hospital_id;
        $data['patient_no'] = $data['patient_no'] ?? $this->generatePatientNo();
        return $this->repository->create($data);
    }

    public function update(Patient $patient, array $data): Patient
    {
        return $this->repository->update($patient, $data);
    }

    public function delete(Patient $patient): bool
    {
        return $this->repository->delete($patient);
    }

    protected function generatePatientNo(): string
    {
        $hospitalId = Auth::user()->hospital_id;
        $last = Patient::withoutGlobalScopes()->where('hospital_id', $hospitalId)->orderBy('id', 'desc')->first();
        $num = $last ? ((int) preg_replace('/\D/', '', $last->patient_no)) + 1 : 1;
        return 'PAT-' . str_pad((string) $num, 6, '0', STR_PAD_LEFT);
    }
}
