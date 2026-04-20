# 🏠 HomeService - Modern MERN Stack Platform

A high-end, production-ready home service marketplace built with the MERN stack (MongoDB, Express, React, Node.js). Featuring a Netflix-style UI, concurrent booking protection, and a robust admin approval workflow.

---

## 🚀 Quick Start Guide

Follow these steps to set up the project on your local machine after cloning.

### 1. Prerequisites
- **Node.js** (v16.x or higher)
- **MongoDB** (Local instance running at `mongodb://localhost:27017`)
- **Git**

### 2. Backend Setup
1. Open your terminal and navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   Create a file named `.env` in the `server` folder:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/homeservice
   JWT_SECRET=yoursupersecretkey
   ```
4. **Seed the Database** (Automatic Setup):
   Run this command to automatically create the services and the admin account:
   ```bash
   node seedAll.js
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### 4. Running the Application
You need to run both the server and the client simultaneously.

- **In the `server` folder**: `node index.js`
- **In the `client` folder**: `npm run dev`

Open your browser at [http://localhost:5173](http://localhost:5173).

---

## 👑 Admin Credentials
Use these to access the Admin Control Panel:
- **Email**: `admin@homeservice.com`
- **Password**: `adminpassword123`

---

## ✨ Key Features
- **Netflix UI**: Premium service cards with 3D hover effects.
- **Concurrent Bookings**: Advanced backend logic prevents double-booking.
- **Admin Panel**: Approve experts, view system statistics, and manage the provider network.
- **Global Auth**: Phone validation with 200+ country flag selection.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Glassmorphism CSS, Lucide Icons.
- **Backend**: Node.js, Express, Mongoose.
- **Database**: MongoDB.
