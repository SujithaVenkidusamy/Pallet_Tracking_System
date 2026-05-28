# 📦 Enterprise Pallet Tracking System (PTS)

An enterprise-grade, full-stack logistics and inventory management system designed to track pallet lifecycles, stock movements, and vendor dispatches. This system bridges the gap between desktop-based administration (SAP-style grids) and touch-friendly mobile warehouse environments, providing real-time visibility into stock location, in-transit cargo, and delivery audits.

---

## 🏗️ Architecture Overview

The project is structured as a decoupled monorepo containing two main packages:

1. **`api_laravel`**: A secure RESTful API built on Laravel 11.
   * Decoupled business logic using the **Service-Repository** pattern.
   * Secure endpoint protection using **Laravel Sanctum** token auth.
   * Comprehensive validation rules and custom middlewares.
   * Integration simulations via mock SAP service feeds.
2. **`app_react`**: A responsive SPA built with React 18, Vite, and Ant Design.
   * **Adaptive Navigation Layout**: Desktop views render an intuitive sidebar layout, whereas mobile screens automatically adapt to a clean, touch-friendly bottom-bar navigation menu.
   * Global state management powered by React Context.
   * Component-based CRUD wrappers for master data maintenance.

---

## ✨ Key Features

### 1. SAP-Style Inventory Manager (Desktop Grid)
* A high-density grid showing all current invoices, DC transfers, and status configurations.
* Supports filtering by date ranges, specific locations, and query terms.
* Double-click/checkbox selection allows dispatch administrators to batch update status to `IN-TRANSIT` and assign destination locations directly from the table.

### 2. Touch-Friendly Warehouse UI (Mobile Optimized)
* Screen sizes under `768px` or users with `VENDOR` roles are directed to a specialized warehouse UI.
* **Mobile Receipt**: An inbound panel showing pending `IN-TRANSIT` items.
* **Double-Entry Verification**: To prevent human error, operators must re-enter the received quantity in a confirmation modal before finalizing acknowledgment.
* **Short-Supply Detection**: Auto-populates remarks and records supply discrepancies when received quantity is less than dispatched quantity.

### 3. Vendor-to-Vendor Challan/DC Transfers
* Allows vendors to dispatch palletized stock directly to other vendor locations under a Delivery Challan (DC) rather than a commercial invoice.
* Supports multi-item dispatch grids with live validation against the vendor's actual current location stock.

### 4. Fine-Grained Master Data Management (CRUD)
Complete administrative tables for maintaining system records:
* **Pallets**: Tracks pallet specifications including built-in accessory counts (`no_of_bins`, `no_of_inserts`, `no_of_pad`, `no_of_top`).
* **Pallet Stocks**: Lists real-time physical inventories per location and vendor.
* **Locations & Location Types**: Defines warehouses, plants, depots, transit terminals, and vendors.
* **Users, Roles & Vendors**: Handles access control for `SUPER_ADMIN`, `ADMIN`, `USER`, and `VENDOR` roles.
* **Products**: Standard catalog mapping SKU items to their UOMs.

---

## ⚙️ Core Business & Stock Logic

The system maintains strict inventory integrity via atomic database transactions (`DB::transaction`) during pallet status transitions:

```
[SOURCE STOCK]                                         [IN-TRANSIT TRANSIT]
   Current Stock: -Qty  ─────────────────────────────► In-Transit Stock: +Qty
                                 (DISPATCH)
                                     │
                                     │
                             (ACKNOWLEDGMENT)
                                     │
                  ┌──────────────────┴──────────────────┐
                  ▼                                     ▼
        [DESTINATION STOCK]                      [SOURCE STOCK]
     (Acknowledge Quantity)                   (Defective Quantity)
  Current Stock: +ReceivedQty              Current Stock: +DefectiveQty
                                         (Defective stock returns to origin)
```

1. **Dispatch (`IN-TRANSIT` status)**:
   * System verifies that the source location has sufficient `curr_stock` for the selected pallet type.
   * Decrements source `curr_stock` by the dispatched quantity.
   * Increments source `in_transit` by the dispatched quantity.
   * Generates a unique transaction number (`TXN-YYYYMMDD-XXXX`).
2. **Acknowledgment (`DELIVERED` status)**:
   * Operators verify the shipment. Any discrepancy is flagged as `defective_qty` (calculated as `dispatch_qty - received_qty`).
   * Decrements source `in_transit` by the full dispatched quantity.
   * Adds the acknowledged `received_qty` to the destination location's `curr_stock`.
   * **Return-to-Source Rule**: Adds the `defective_qty` back to the source location's `curr_stock` (since those pallets are returned or withheld at origin).

---

## 💾 Database Schema

The SQLite/MySQL database contains the following critical tables:

* **`users` / `vendors` / `roles`**: Manages authorization scopes.
* **`pallets`**: Extended metadata including:
  * `no_of_bins` (Integer)
  * `no_of_inserts` (Integer)
  * `no_of_pad` (Integer)
  * `no_of_top` (Integer)
* **`locations`**: Plant/Depot coordinates.
* **`vendor_locations`**: Pivot mapping defining which locations are managed by which active vendors.
* **`pallet_stocks`**: Tracks `curr_stock` and `in_transit` for every `pallet_id` + `location_id` + `vendor_id` combination.
* **`pallet_transactions`**: Audit trail of every stock dispatch, tracking sender, receiver, dispatch date, acknowledged qty, defective count, and reference documents (`dc_no` / `invoice_no`).
* **`pallet_movements`**: Low-level history logs tracking status changes (`from_status` -> `to_status`) with timestamps and user associations.

---

## 🔌 API Endpoint Directory

All routes except `/login` require a bearer token obtained via Laravel Sanctum.

| Method | Endpoint | Description | Role Allowed |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/login` | Authenticate and obtain Sanctum token | Public |
| **GET** | `/api/me` | Fetch active user credentials and role context | Authenticated |
| **POST** | `/api/logout` | Revoke active access token | Authenticated |
| **GET** | `/api/masters/dropdowns` | Fetch active masters for form selections | Authenticated |
| **GET** | `/api/inventory` | List current inventory (Invoices & Challans) | All Roles |
| **POST**| `/api/inventory/sync` | Simulates sync of mock invoice feeds from SAP | ADMIN, SUPER_ADMIN |
| **POST**| `/api/inventory/transfer` | Initiate vendor-to-vendor Delivery Challan (DC) transfer | VENDOR |
| **PUT** | `/api/inventory/{id}` | Dispatch or Acknowledge receipt of a pallet invoice | VENDOR, ADMIN |
| **PUT** | `/api/inventory/txn_{id}`| Acknowledge receipt of a custom DC transfer transaction | VENDOR, ADMIN |
| **GET** | `/api/inventory/{id}/history` | Fetch movement logs and status timeline | All Roles |
| **GET** | `/api/reports/pallet-stock` | Retrieve aggregated pallet inventory logs | All Roles |
| **GET** | `/api/reports/pallet-transactions` | Retrieve historical ledger of pallet transactions | All Roles |
| **GET** | `/api/dashboard/stats` | Retrieve KPI counts and recent movements summary | All Roles |
| *CRUD* | `/api/pallets` | Create, Read, Update, Delete Pallets master records | SUPER_ADMIN |
| *CRUD* | `/api/locations` | Create, Read, Update, Delete Locations master records | SUPER_ADMIN |
| *CRUD* | `/api/users` | Create, Read, Update, Delete Users master records | SUPER_ADMIN |
| *CRUD* | `/api/vendors` | Create, Read, Update, Delete Vendors master records | SUPER_ADMIN |
| *CRUD* | `/api/pallet-stocks` | Create, Read, Update, Delete Pallet Stocks manually | SUPER_ADMIN |

---

## 🚀 Installation & Local Setup

### Prerequisites
* **PHP**: `^8.2`
* **Node.js**: `^18.0` / **npm**
* **Composer**

### 1. Backend Setup (`api_laravel`)
1. Navigate to the api directory:
   ```bash
   cd api_laravel
   ```
2. Install PHP package dependencies:
   ```bash
   composer install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Initialize the dev SQLite database:
   ```bash
   touch database/database.sqlite
   ```
5. Run migrations and database seeders (creates demo users, vendors, and initial stocks):
   ```bash
   php artisan migrate --seed
   ```
6. Start the local Laravel API server:
   ```bash
   php artisan serve
   ```
   *The API will run by default at `http://127.0.0.1:8000`.*

### 2. Frontend Setup (`app_react`)
1. Navigate to the frontend directory:
   ```bash
   cd app_react
   ```
2. Install node dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The client application will run at `http://localhost:5173` (or next open port).*

---

## 🧪 Testing Suite

The backend contains automated tests verifying the integrity of stock transitions, user access, and validation safeguards:

* Run the PHPUnit testing suite:
  ```bash
  cd api_laravel
  php artisan test
  ```

### Covered Test Categories
1. **`DcTransferTest.php`**:
   * Validates vendor DC transfers without generating commercial invoices.
   * Assures source stock decrementing and in-transit tracking.
   * Validates target vendor's inbound visibility.
   * Assures that defective units return back to the source location's current inventory upon receipt acknowledgment.
2. **`PalletTest.php`**:
   * Assures validation checks for pallet accessories: refuses creation if `no_of_bins`, `no_of_inserts`, `no_of_pad`, or `no_of_top` are omitted.
   * Validates database insertions and update payloads.
