🚗 Vehicle Rental System – Backend API

A complete backend service for managing a vehicle rental business, including vehicles, customers, bookings, authentication, and admin controls.

📌 Project Overview

This backend API manages:

Vehicles – Inventory, availability tracking

Customers – Account creation, profile updates

Bookings – Rent, return, cancel vehicles with automated pricing

Authentication – Secure login/signup with JWT

Role System – Admin & Customer access levels

🛠️ Technology Stack:

| Technology               | Purpose                       |
| ------------------------ | ----------------------------- |
| **Node.js + TypeScript** | Backend runtime & type safety |
| **Express.js**           | Web framework                 |
| **PostgreSQL**           | Relational database           |
| **pg**                   | PostgreSQL client             |
| **bcrypt**               | Password hashing              |
| **jsonwebtoken (JWT)**   | Authentication                |

📂 Project Structure:
src/
│── controllers/ # Route controllers
│── routes/ # API route files
│── middleware/ # Auth & role middlewares
│── models/ # Database queries/models
│── utils/ # Helpers / validators
│── app.ts # App entry
│
package.json
tsconfig.json
README.md

🔐 Authentication API:

| Method   | Endpoint              | Access | Description             |
| -------- | --------------------- | ------ | ----------------------- |
| **POST** | `/api/v1/auth/signup` | Public | Register a new user     |
| **POST** | `/api/v1/auth/signin` | Public | Login and get JWT token |

🚘 Vehicle API:

| Method | Endpoint | Access | Description
| **POST** | `/api/v1/vehicles` | Admin | Add new vehicle |
| **GET** | `/api/v1/vehicles` | Public | List all vehicles |
| **GET** | `/api/v1/vehicles/:vehicleId` | Public | Single vehicle details |
| **PUT** | `/api/v1/vehicles/:vehicleId` | Admin | Update vehicle |
| **DELETE** | `/api/v1/vehicles/:vehicleId` | Admin | Delete vehicle (only if no active bookings) |

👤 Users API:

| Method     | Endpoint                | Access       | Description                              |
| ---------- | ----------------------- | ------------ | ---------------------------------------- |
| **GET**    | `/api/v1/users`         | Admin        | View all users                           |
| **PUT**    | `/api/v1/users/:userId` | Admin / Self | Update user or own profile               |
| **DELETE** | `/api/v1/users/:userId` | Admin        | Delete user (only if no active bookings) |

📅 Bookings API:

| Method | Endpoint | Access | Description

| **POST** | `/api/v1/bookings` | Customer/Admin |booking |
| **GET** | `/api/v1/bookings` | Role-based | Admin: all bookings / Customer: own
| **PUT** | `/api/v1/bookings/:bookingId` | Role-based | Customer: cancel / Admin: return vehicle

📐 Booking Logic

Validates vehicle availability

Calculates total:

total_price = daily_rent_price × total_days

Sets vehicle status:

On rent → booked

On return → available

Customers can cancel only before start date

Admin can mark a booking as returned
