# School Clubs App

A full-stack mobile application for managing school clubs built with React Native (Expo) and Express.js.

## Project Structure

```
├── backend/               # Express.js API server
│   ├── database/          # SQL schema and seed files
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   └── services/      # Business logic
│   └── package.json
│
└── mobile/                # React Native (Expo) app
    ├── app/               # Expo Router screens
    │   ├── (auth)/        # Authentication screens
    │   ├── (tabs)/        # Main tab screens
    │   └── club/          # Club detail screen
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── context/       # React contexts
    │   ├── services/      # API service
    │   └── types/         # TypeScript types
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your PostgreSQL connection string and JWT secret.

5. Create the database tables:
   ```bash
   psql -d your_database -f database/schema.sql
   ```

6. (Optional) Seed the database with sample data:
   ```bash
   psql -d your_database -f database/seed.sql
   ```

7. Start the server:
   ```bash
   npm run dev
   ```

### Mobile App Setup

1. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update the API URL in `src/services/api.ts` to point to your backend server.

4. Start the Expo development server:
   ```bash
   npm start
   ```

5. Scan the QR code with Expo Go app on your device or run on a simulator.

## Features

### User Roles

- **Admin**: Can create clubs and assign managers
- **Student**: Can view clubs, join clubs, and view posts
- **Club Manager**: Can create posts for their assigned club

### Screens

- **Login/Register**: Authentication screens
- **Home (Clubs)**: List of all available clubs
- **My Clubs**: Clubs the user has joined
- **Club Details**: View club info and posts, join/leave club
- **Profile**: User info, managed clubs, theme settings

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Sign in
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update profile

#### Clubs
- `GET /api/clubs` - List all clubs
- `GET /api/clubs/:id` - Get club details
- `POST /api/clubs` - Create club (admin only)
- `PUT /api/clubs/:id` - Update club (admin only)
- `DELETE /api/clubs/:id` - Delete club (admin only)
- `PUT /api/clubs/:id/manager` - Assign manager (admin only)
- `POST /api/clubs/:id/join` - Join club
- `DELETE /api/clubs/:id/leave` - Leave club
- `GET /api/clubs/:id/members` - Get club members
- `GET /api/clubs/user/my-clubs` - Get user's clubs

#### Posts
- `GET /api/posts/club/:clubId` - Get posts for a club
- `GET /api/posts/:id` - Get single post
- `POST /api/posts/club/:clubId` - Create post (manager only)
- `PUT /api/posts/:id` - Update post (author only)
- `DELETE /api/posts/:id` - Delete post (author only)

## Tech Stack

### Backend
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs for password hashing

### Mobile
- React Native with Expo
- Expo Router for navigation
- NativeWind (Tailwind CSS)
- Axios for API requests
- AsyncStorage for local storage

## Theme Support

The app supports light and dark mode with automatic system theme detection. Users can manually switch between:
- Light mode
- Dark mode
- System (follows device settings)
