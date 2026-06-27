# Maison Cafe POS

A full-stack point-of-sale system for a cafe, built as a portfolio project for internship applications. The app covers day-to-day counter workflows: staff login, menu management, add-ons, order checkout, order history, daily reporting, receipt printing, and cash drawer control through a thermal receipt printer.

## Features

- Role-based staff login for Admin, Manager, and Cashier users
- New order workflow with menu filtering, add-ons, cart editing, cash/card payment, and pending/paid order states
- Menu item management with archive/unavailable behavior that preserves historical orders
- Add-on catalog and category rules for configurable item modifiers
- Order history with filters, order detail view, receipt preview, and receipt reprint
- Daily report dashboard with revenue, category, hourly, top item, and staff performance data
- Company profile settings for receipt information
- Windows thermal printer integration for ESC/POS receipt printing
- Cash drawer pulse through the receipt printer drawer port
- Spring Boot REST API backed by MySQL

## Tech Stack

**Frontend**

- React 19
- Vite
- React Router
- Tailwind CSS

**Backend**

- Java 17
- Spring Boot 3
- Spring Web
- Spring Data JPA / Hibernate
- MySQL

**Hardware Integration**

- ESC/POS receipt printing through Windows printer queues
- Cash drawer opening through the printer drawer port

## Project Structure

```text
coffee-pos/
  backend/      Spring Boot API, persistence, seed data, reporting, printer service
  frontend/     React POS interface
```

## Local Setup

### Prerequisites

- Node.js 22.13 or newer
- Java 17
- MySQL 8
- A Windows-installed receipt printer for hardware printing tests

### Database

Create a MySQL database:

```sql
CREATE DATABASE coffee_pos;
```

Configure backend environment variables in `backend/.env.local`:

```env
SPRING_DATASOURCE_URL="jdbc:mysql://127.0.0.1:3306/coffee_pos?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
```

### Backend

From `backend/`, build and run the Spring Boot app:

```powershell
cd backend
mvn -DskipTests package
.\run-local.ps1
```

The API runs on:

```text
http://localhost:8080
```

### Frontend

From `frontend/`, install dependencies and start Vite:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://127.0.0.1:5173
```

The Vite dev server proxies `/api` requests to the backend.

## Demo Accounts

The app creates demo users only when the users table is empty.

```text
Admin:    @admin    / admin123
Manager:  @manager  / manager123
Cashier:  @cashier1 / cashier123
```

If user records are edited later, the app will not overwrite them on restart.

## Receipt Printer And Cash Drawer

Install the printer driver in Windows first. The printer should appear in Windows as a printer queue, for example:

```text
80mm Series Printer
```

Then open:

```text
Settings -> Printer
```

Use:

- `Refresh` to reload Windows printers
- `Test Print` to print a sample receipt
- `Open Drawer` to send the cash drawer pulse

The cash drawer must be connected to the receipt printer drawer port, not directly to the computer.

## Desktop App

The project also includes an Electron desktop package. The desktop app starts the Spring Boot backend automatically, serves the built React frontend from the backend, and stores data in a local H2 file database. Users do not need to install Java, Node.js, or MySQL to run the packaged app.

Prepare desktop resources from the repository root:

```powershell
.\scripts\build-desktop.ps1
```

Build the Windows installer:

```powershell
cd desktop
npm install
npm run dist
```

The installer is generated in:

```text
desktop/dist/
```

The receipt printer driver still needs to be installed in Windows because hardware drivers are managed by the operating system.

## Verification

Frontend:

```powershell
cd frontend
npm run build
```

Backend:

```powershell
cd backend
mvn -DskipTests package
```

## Notes

This project is designed as a practical internship portfolio project. It focuses on realistic POS workflows, persistence, role-based operations, reporting, and local hardware integration rather than a marketing-style demo page.
