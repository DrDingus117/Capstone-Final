# Autism Information Portal: Explore, Learn, and Understand

A web and phone app that teaches what autism is. It combines sourced research with lived experience, lists trusted resources, maps autism centers in Washington, and shows live numbers about its own data.

Built by Marcus Pendleton for the Capstone, Mobile, and Data Analytics classes.

## Features

- **Home:** a preview of three topics, with a pointer to the Glossary.
- **Glossary:** topics with full text, a Sources list, and comments. Topics and comments can be added, edited, and deleted.
- **Resources:** trusted organizations, with add, edit, and delete.
- **Locations:** a map of autism centers (markers, address, phone, services), with add, edit, and delete. A new center appears as a new pin.
- **Analytics:** summary cards and bar charts calculated by SQL queries in the API.
- **About:** contact information and icon credits.

The same screens run on the web and on a phone.

## How it works

```
App (Expo + React Native)  ->  API (Node + Express 5)  ->  SQLite database
```

Every page loads its data from the API, and every change is a request to the API:

| Action | HTTP verb | SQL |
|---|---|---|
| Create | POST | INSERT |
| Read | GET | SELECT |
| Update | PUT | UPDATE |
| Delete | DELETE | DELETE |

Every record has an integer `id`. The data lives only in the SQLite file `backend/data/app.db`; there are no JSON or JavaScript data files. Settings (port, database path) are in `backend/config.ini`, and the tables and indexes are defined in `backend/schema.sql`.

## Data and analysis (Capstone)

**Data collected**
- **Topics (11):** written from lived experience and backed by sources such as the CDC, NIMH, and peer-reviewed studies. Every topic lists its sources.
- **Resources (14):** advocacy and research organizations.
- **Autism centers (7):** addresses, phone numbers, and services taken from each organization's own pages; map coordinates copied from Google Maps.

**Analysis.** The API answers questions about the data with SQL (`COUNT`, `GROUP BY`) and the Analytics page charts the results: topics per category, centers per city, and services offered.

**What the data shows**
- The topics fall into 3 categories: Daily Life (5), Basics (3), and Sensory (3). The average topic is about 139 words, and all 11 have sources.
- Five of the seven centers are in Seattle, Everett, Lynnwood, and Snohomish; the other two are in Tacoma and Federal Way. Centers are concentrated along the Interstate 5 corridor.
- **Limitation:** the list only covers the Puget Sound area. There are no centers for eastern Washington or southwest Washington, so the map under-represents those regions. Adding more centers is a form submission, not a code change.

## Database design and Big O

SQLite stores each table and index as a B-tree. Big O notes are written above each function in `backend/store.js`.

| Query | Big O |
|---|---|
| Get, insert, update, or delete one record by id | O(log n) |
| List all rows | O(n) |
| Filter by category or search with LIKE (no usable index) | O(n) |
| Analytics with GROUP BY | O(n log n) |
| A topic's paragraphs, before the index and after it | O(m), then O(log m) |

SQLite does not index foreign keys on its own, so `schema.sql` adds indexes on `topic_id` and `center_id`.

## Mobile course outcomes addressed

- **Maps and Location Services:** the Locations screen shows each center as a marker on an OpenStreetMap map (Leaflet), fed by the API.
- **User Interface:** a tab-based layout with the same navigation on every screen and forms for adding and editing data.

## Run it

You need Node.js 22.13 or newer, and the Expo Go app for a phone.

1. **API:** `cd backend`, then `npm install`, then `npm start`. It runs at `http://localhost:3000`.
2. **App:** in the project root, `npm install`, then `npx expo start`. Press `w` for the web version, or scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi.

## Project structure

```
backend/        API (server.js, store.js, db.js, schema.sql, config.ini, data/app.db)
src/app/        one file per screen (index, glossary, resources, locations, analytics, about)
src/hooks/      use-api.ts (loads data and sends changes)
src/constants/  api.ts (works out where the API is)
src/components/ tab bars and the map
```

## Reflection

- What did I learn about moving from data files to a database and an API?
  I learned that the app shouldn't read its data from files directly. Moving the topics, resources, and centers into SQLite behind an API means every change goes through one place, and the data is still there after the app restarts. I also learned that a phone can't reach "localhost" on my computer, so the app needs my computer's network address. At first I typed my IP address in by hand and had to change it between home and class, so I made the app detect the address automatically.

- What was the hardest decision or weirdest/hardest bug, and how did I work through it?
  The hardest decision was what to build. I considered an app about top games or consoles, but I chose this one because it's personal to me and could help other people understand autism. The weirdest bug was the Home screen never loading data on my phone. It had its own hard-coded address with no "http://" and no port, so every request failed even though the API was running. I fixed it by making every screen use the same helper for the address.

- What would I add or change next?
  I would add a login and sign-up screen, because right now anyone can edit or delete the data. I would also add autism centers outside the Puget Sound area, since the map only covers western Washington, and add a "Near me" feature that uses the phone's location.

## Credits

- Map data: © OpenStreetMap contributors. Map library: Leaflet.
- Icons: Flaticon (Open Book, Info, and Compass free icons).
- Topic sources are listed on each Glossary topic.