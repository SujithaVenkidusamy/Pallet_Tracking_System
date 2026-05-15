<?php

namespace App\Services\SAP;

use Illuminate\Support\Facades\Log;

class MockSAPService
{
    public function fetchInvoices($filters = [])
    {
        // Simulated SAP Response
        return [
            [
                'invoice_no' => 'INV-001',
                'inv_from_date' => '2024-05-01',
                'inv_to_date' => '2024-05-10',
                'plant' => 'P-01',
                'pallet_code' => 'PALLET-1',
                'product_code' => 'PROD-001',
                'qty' => 24,
                'uom' => 'EA',
                'customer_name' => 'TATA',
                'from_location' => 'L-01',
                'to_location' => 'L-02',
                'status' => 'IN-TRANSIT',
                'pallet_mode' => 'LOADED',
                'remarks' => 'Fragile items'
            ],
            [
                'invoice_no' => 'INV-002',
                'inv_from_date' => '2024-05-02',
                'inv_to_date' => '2024-05-12',
                'plant' => 'P-02',
                'pallet_code' => 'PALLET-2',
                'product_code' => 'PROD-002',
                'qty' => 150,
                'uom' => 'PR',
                'customer_name' => 'Apache',
                'from_location' => 'L-03',
                'to_location' => 'L-04',
                'status' => 'IN-TRANSIT',
                'pallet_mode' => 'LOADED',
                'remarks' => '-'
            ]
        ];
    }
}
