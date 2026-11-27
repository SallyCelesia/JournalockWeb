# JournalSpace

JournalSpace is a browser-based journaling app built with React and Express JS. It gives each day its own space for writing and revisiting entries, with a calm, responsive interface and light and dark UI themes.

## Features

- Browse journal pages by year, month, and day.
- Create, edit, and clear entries for a selected day.
- Optionally encode entries and verify a passkey before decoding them.
- Switch between light and dark themes; the preference is saved in browser local storage.
- Use the app on desktop and mobile screen sizes.

## Technology

- React 19
- React Router for client-side navigation
- Vite for development and production builds
- React Icons for interface icons
- Express API in the repository's `Backend` directory

## Application routes

| Route | Description |
| --- | --- |
| `/` | Home page and journal-year selection |
| `/features` | Overview of app features |
| `/:year/monthlist` | Months in a journal year |
| `/:year/:month/daylist` | Days in a selected month |
| `/journalentry/:year/:month/:day` | View and edit a day's entries |

## Getting started

### Requirements

- Node.js and npm

### Start the frontend

From the `Frontend` directory, install dependencies and start Vite:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Frontend scripts

Run these commands from `Frontend`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `Frontend/dist` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint on the frontend source |

## Backend and API

The Express backend is in `Backend`. To start it from the repository root:

```sh
npm install
npm start
```

The server listens on port `5000` by default; set the `PORT` environment variable to use another port. Journal data is stored by the backend in `Backend/Data/journalData.json`.

The entry page currently sends requests to a hosted API URL configured directly in `Frontend/src/Pages/Entry.jsx`. To use a local backend, update those URLs to point to your local server.

The API currently supports:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/entries/:year/:month/:day` | Retrieve a day's entries |
| `POST` | `/api/entries` | Save or update a day's entries |
| `POST` | `/api/verify-passkey` | Verify a passkey for an entry |
| `DELETE` | `/api/entries/:year/:month/:day` | Delete a day's entries |

## Project structure

```text
Frontend/
├── src/
│   ├── Components/   # Shared UI components
│   ├── Context/      # Theme state and provider
│   ├── Pages/        # Home, features, calendar, and entry views
│   ├── App.jsx       # Application routes
│   └── main.jsx      # React entry point
├── index.html
└── package.json

Backend/
├── Data/             # Journal JSON data
├── Routes/           # Express API routes
└── server.js         # API server entry point
```