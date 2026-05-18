# FitForge MERN Fitness Tracker

FitForge is a full-stack MERN fitness tracker submission with JWT authentication, MongoDB schemas, workout tracking, nutrition logs, goal management, progress charts, responsive React UI, REST APIs, and deployment-ready configuration.

## Tech Stack

- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- JWT auth + bcrypt password hashing
- Recharts progress visualizations
- Render backend deployment config
- Vercel frontend deployment config

## Features

- Register, login, and protected user sessions
- Dashboard summary for workouts, calories, macros, and goals
- Workout CRUD with exercise sets, duration, calories, and training type
- Nutrition CRUD with meals, calories, protein, carbs, fats, and meal type
- Goal CRUD with target/current values and completion status
- Progress endpoint with MongoDB aggregation for chart data
- Responsive dark UI inspired by the provided fitness tracker concept

## Project Structure

```text
fitforge-mern/
  client/       React frontend
  server/       Express API, MongoDB schemas, controllers, routes
  render.yaml   Render deployment blueprint
```

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env`:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/fitforge
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
PORT=5000
```

3. Create `client/.env`:

```bash
VITE_API_URL=http://localhost:5000/api
```

4. Optional sample data:

```bash
npm run seed
```

5. Run both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend health check: `http://localhost:5000/api/health`

## API Overview

All protected routes require:

```http
Authorization: Bearer <jwt>
```

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Workouts

- `GET /api/workouts`
- `POST /api/workouts`
- `PUT /api/workouts/:id`
- `DELETE /api/workouts/:id`

### Nutrition

- `GET /api/nutrition`
- `POST /api/nutrition`
- `PUT /api/nutrition/:id`
- `DELETE /api/nutrition/:id`

### Goals

- `GET /api/goals`
- `POST /api/goals`
- `PUT /api/goals/:id`
- `DELETE /api/goals/:id`

### Progress

- `GET /api/progress/summary`
- `GET /api/progress/charts`

## Deployment

### Backend on Render

- Create a Render Web Service from this repo.
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Add `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`.

The included `render.yaml` can also be used as a blueprint.

### Frontend on Vercel

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to your deployed API URL, ending in `/api`.
"# fitness" 
"# fitness" 
