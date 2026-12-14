# Africano Shop — أفريكانو شوب (Full Production Platform & Flutter App)

Trust-first electronics marketplace for Egypt & Africa (laptops, SSD/HDD, RAM, cameras, accessories) covering **Phases 1, 2, and 3**, plus a full-stack **Express API & Domain/Payment Webhook backend** (`server.ts`).

## Architecture Overview

1. **Full-Stack Web Platform (`server.ts` + `src/`)**:
   - **Express Backend (`server.ts`)**: Serves Vite in dev (`tsx server.ts`) and static bundle in production, providing `/api/health`, `/api/domain-config`, `/api/passport/verify/:serial`, and `/api/escrow/webhook` for custom domains & developer payment portals.
   - **Frontend (`src/`)**: Full bilingual + trilingual (**Arabic RTL default**, **English**, **French**) and multi-currency (**EGP, NGN, KES, MAD**) responsive experience with Light/Dark mode.
   - **All Features Implemented**:
     - Phone OTP Auth with 4 roles (**Buyer, Seller, Certified Technician, Admin**)
     - **Device Passport** with scannable QR code, SMART/Battery/MemTest/Shutter diagnostics, and stolen-serial registry check
     - **Fair Price Meter** (Great Deal / Fair Price / Above Market)
     - **Pluggable Escrow Checkout** (Vodafone Cash, InstaPay, Fawry, COD, M-Pesa, MTN MoMo, Developer/Pi Pay) + 48h inspection window + dispute arbitration
     - **Compatibility Checker** + **Upgrade-Instead-of-Replace Planner** + **Certified Technician Booking**
     - **Trade-In Estimator & Wallet Credit** + **E-Waste Recycling Map & Reward Points**
     - **Buyer–Seller Chat**, **Verified Reviews**, **Report Listing**, **Seller Dashboard**, and **Admin Web Panel** (Disputes, Stolen Registry, Compatibility DB, Price Benchmarks, Domain & Pay Webhook Config)

2. **Flutter Clean-Architecture App (`flutter_app/`)**:
   - Riverpod state management, `qr_flutter` passports, pluggable `EscrowPaymentProvider` (`lib/core/payments/payment_provider.dart`), Home, Seller Dashboard, Escrow Checkout, Compatibility & Upgrade Planner, and Trade-In & E-Waste screens.

## Setup & Deployment

### Web + API Server
```bash
npm install
npm run dev       # Runs Express + Vite on port 3000
npm run build     # Production Vite build
npm start         # Runs production server.ts
```

### Connecting Custom Domain & Developer / Pay Portal
Set in `.env` (or update live in the Admin Panel -> Domains & Pay Portal tab):
- `CUSTOM_DOMAIN="africanoshop.africa"`
- `PAYMENT_DOMAIN="pay.africanoshop.africa"`
- `DEVELOPER_APP_ID` & `PAYMENT_WEBHOOK_SECRET`
- Point payment provider callbacks to `POST https://<your-domain>/api/escrow/webhook`.

### Flutter Mobile App
```bash
cd flutter_app
flutter pub get
flutter run
```
