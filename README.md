# Classified Ads Marketplace Frontend

This is a modern React 19 frontend for a classified ads marketplace, built with Vite, Axios, React Router, and Material-UI (MUI).

## Features

- User authentication (JWT)
- Listings browsing, search, filters, and pagination
- Listing details page
- User profile and favorites
- Real-time chat (Socket.io)
- Admin dashboard

## Tech Stack

- React 19
- Vite
- Axios (API calls)
- React Router v7
- Material-UI (MUI)
- Socket.io-client

## Project Structure

- `src/services/axios.js`: Axios instance for API calls
- `src/pages/`: App pages (Home, Login, Register, Listings, Profile, etc.)
- `src/components/`: Reusable UI components
- `src/hooks/`: Custom React hooks
- `src/context/`: React context providers (auth, chat, etc.)
- `src/utils/`: Utility functions

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. The app will run at `http://localhost:5173` by default.

## API

- The frontend expects the backend API to be running at `http://localhost:5000/api`.
- Change the `baseURL` in `src/services/axios.js` if your backend is hosted elsewhere.
