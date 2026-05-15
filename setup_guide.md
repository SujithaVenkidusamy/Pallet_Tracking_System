# Pallet Tracking System - Setup Guide

This enterprise-grade Full Stack Pallet Tracking System is built with Laravel 11 and React (Vite).

## Tech Stack
- **Backend**: Laravel 11, Sanctum Auth, Repository Pattern, Service Layer.
- **Frontend**: React, Ant Design, Axios, Context API.
- **Database**: SQLite (Development) / MySQL (Production ready).

## Prerequisites
- PHP 8.2+
- Composer
- Node.js & npm

## Backend Setup (api_laravel)
1. Navigate to the backend directory:
   ```bash
   cd api_laravel
   ```
2. Install dependencies:
   ```bash
   composer install
   ```
3. Initialize the database (SQLite by default for dev):
   ```bash
   touch database/database.sqlite
   php artisan migrate --seed
   ```
4. Start the server:
   ```bash
   php artisan serve
   ```

## Frontend Setup (app_react)
1. Navigate to the frontend directory:
   ```bash
   cd app_react
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Access Credentials
- **Super Admin**: `admin@pallet.com` / `password`
- **Vendor**: `vendor@pallet.com` / `password`

## Key Features
- **Inventory Manager**: SAP-style grid with multi-row updates and SAP sync simulation.
- **Mobile Optimized**: Touch-friendly receipt and transfer screens matching SAP warehouse UI.
- **Clean Architecture**: Decoupled business logic using Services and Repositories.
- **Audit Tracking**: Automatic tracking of status changes and movements.
- **Responsive Design**: Auto-switching between sidebar (desktop) and bottom-nav (mobile).
