# Autism Information Portal: Explore, Learn, and Understand

A web and phone app that teaches what autism is. It combines sourced research with lived experience, lists trusted resources, maps autism centers in Washington, and shows live numbers about its own data.

Built by Marcus Pendleton for the Capstone, Mobile, and Data Structures classes. **ONE PROJECT COVERS ALL THREE CLASSES.** Each class has its own section below.

## Where to find each class

| Class | Section | Main code |
| --- | --- | --- |
| **CAPSTONE** | [Class: Capstone](#class-capstone) | `backend/` (API, SQLite database, SQL analytics) |
| **MOBILE** | [Class: Mobile](#class-mobile) | `src/` (screens, location, weather, animation, offline banner) |
| **DATA STRUCTURES** | [Class: Data Structures](#class-data-structures) | `backend/structures/` (hash table, two queues, tests, benchmark) |

## Features

- **Home:** a preview of three topics, with a pointer to the Glossary, and a "Recent activity" list of the latest changes made in the app.
- **Glossary:** topics with full text, a Sources list, and comments. Topics and comments can be added, edited, and deleted. A search box finds topics by word.
- **Resources:** trusted organizations, with add, edit, and delete.
- **Locations:** a map of autism centers (markers, address, phone, services), with add, edit, and delete. A new center appears as a new pin. A **NEAR ME** button shows how far each center is from you (nearest first), each center has a **DIRECTIONS** link, and a weather card shows current conditions.
- **Analytics:** summary cards and bar charts calculated by SQL queries in the API.
- **About:** contact information and icon credits.

The same screens run on the web and on a phone.

## How it works

```
App (Expo + React Native)  ->  API (Node + Express 5)  ->  SQLite database
```

Every page loads its data from the API, and every change is a request to the API:

| Action | HTTP verb | SQL    |
| ------ | --------- | ------ |
| Create | POST      | INSERT |
| Read   | GET       | SELECT |
| Update | PUT       | UPDATE |
| Delete | DELETE    | DELETE |

Every record has an integer `id`. The data lives ONLY in the SQLite file `backend/data/app.db`; there are no JSON or JavaScript data files. Settings (port, database path) are in `backend/config.ini`, and the tables and indexes are defined in `backend/schema.sql`.

Two things are kept in memory instead of the database, because they are built from the data and can be rebuilt at any time: the Glossary search index and the Recent activity list (see the Data Structures class below). The activity list STARTS EMPTY each time the API restarts.

## Run it

You need Node.js 22.13 or newer, and the Expo Go app for a phone.

1. **API:** `cd backend`, then `npm install`, then `npm start`. It runs at `http://localhost:3000`.
2. **App:** in the project root, `npm install`, then `npx expo start`. Press `w` for the web version, or scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi.

**NOTE:** on the web, browsers ONLY allow location (the Near me button) on `localhost` or an HTTPS address. It always works in Expo Go on a phone.

## Project structure

```
backend/             API (server.js, store.js, db.js, search-index.js, activity.js,
                     schema.sql, config.ini, data/app.db)
backend/structures/  hash-table.js, queue.js (array and linked-list), structures.test.js, benchmark.js
src/app/             one file per screen (index, glossary, resources, locations, analytics, about)
src/hooks/           use-api.ts (loads data and sends changes), use-location.ts (Near me)
src/constants/       api.ts (works out where the API is)
src/components/      tab bars, the map, weather-card, fade-in, offline-banner
```

---

## CLASS: CAPSTONE

**WHAT THIS CLASS COVERS:** collecting real data, storing it in a database behind an API, and analyzing it with SQL.

### Data and analysis

**Data collected**

- **Topics (11):** written from lived experience and backed by sources such as the CDC, NIMH, and peer-reviewed studies. EVERY TOPIC LISTS ITS SOURCES.
- **Resources (14):** advocacy and research organizations.
- **Autism centers (7):** addresses, phone numbers, and services taken from each organization's own pages; map coordinates copied from Google Maps.

**Analysis.** The API answers questions about the data with SQL (`COUNT`, `GROUP BY`) and the Analytics page charts the results: topics per category, centers per city, and services offered.

**What the data shows**

- The topics fall into 3 categories: Daily Life (5), Basics (3), and Sensory (3). The average topic is about 139 words, and all 11 have sources.
- Five of the seven centers are in Seattle, Everett, Lynnwood, and Snohomish; the other two are in Tacoma and Federal Way. Centers are concentrated along the Interstate 5 corridor.
- **LIMITATION:** the list ONLY covers the Puget Sound area. There are no centers for eastern Washington or southwest Washington, so the map under-represents those regions. Adding more centers is a form submission, not a code change.

### Database design and Big O

SQLite stores each table and index as a B-tree. Big O notes are written above each function in `backend/store.js`.

| Query                                                    | Big O               |
| -------------------------------------------------------- | ------------------- |
| Get, insert, update, or delete one record by id          | O(log n)            |
| List all rows                                            | O(n)                |
| Filter by category or search with LIKE (no usable index) | O(n)                |
| Glossary search box, one word (hash table index)         | O(1) average        |
| Analytics with GROUP BY                                  | O(n log n)          |
| A topic's paragraphs, before the index and after it      | O(m), then O(log m) |

SQLite does not index foreign keys on its own, so `schema.sql` adds indexes on `topic_id` and `center_id`.

### Deployment (IIS)

The web version is deployed **LOCALLY** on Windows IIS, as set for solo projects.

| Part | How it runs |
| --- | --- |
| Website | IIS site `Autism-Site` on port **8080**, serving the built web version of the app at `http://localhost:8080` |
| API | **STARTED SEPARATELY** with `npm start` in `backend/`, at `http://localhost:3000` |
| Database | `backend/data/app.db`, the SQLite file the API reads and writes |

**Steps**

1. Build the web version from the project root with `npx expo export --platform web`. This creates the `dist` folder.
2. In IIS Manager (run as administrator), add a site named `Autism-Site`, set its physical path to the `dist` folder, and bind it to port 8080.
3. Start the API with `npm start` in `backend/`.
4. Open `http://localhost:8080`. The API MUST BE RUNNING, or the pages load but show "Couldn't load...".

**Setup note.** IIS needs the Windows features Windows Process Activation Service, Static Content, Default Document, and HTTP Errors turned on (Control Panel, Turn Windows features on or off). Without them, IIS shows "Service WAS was not found" and the site will not start. The Near me button works on this version because `localhost` counts as a secure address.

---

## CLASS: MOBILE

**WHAT THIS CLASS COVERS:** one app on the web AND a phone, using the device's location, an outside data feed, animation, and system events.

### Mobile course outcomes addressed

- **MAPS AND LOCATION SERVICES:** the Locations screen shows each center as a marker on an OpenStreetMap map (Leaflet), fed by the API. The **NEAR ME** button (`src/hooks/use-location.ts`, using `expo-location`) asks permission ONLY WHEN TAPPED, reads the device's position once, and works out the straight-line distance in miles to each center with the haversine formula. The centers are then sorted nearest first. The position STAYS ON THE DEVICE and is NEVER SENT to this app's own API. Each center also has a **DIRECTIONS** link that opens Google Maps with that center as the destination.
- **USER INTERFACE:** a tab-based layout with the same navigation on every screen and forms for adding and editing data.
- **ANIMATION:** `src/components/fade-in.tsx` fades each center card and the weather card in while sliding them up a few pixels, using React Native's `Animated` API (the native driver on a phone, JavaScript on the web).
- **EXTERNAL DATA FEED:** `src/components/weather-card.tsx` loads current temperature, conditions, and wind from the free Open-Meteo API (no key needed), so a visitor can check the weather before travelling to a center. It uses the person's position after they tap Near me (rounded to about 1 km so the exact position is not shared) and Seattle before that. If the request fails, for example when a browser's tracker blocker blocks `api.open-meteo.com`, the card shows an error message INSTEAD OF BREAKING.
- **SYSTEM EVENTS:** `src/components/offline-banner.tsx` listens for the device's network-change events (`@react-native-community/netinfo`) and shows a banner while there is no connection, because the map, weather, and API all need one.

---

## CLASS: DATA STRUCTURES

**WHAT THIS CLASS COVERS:** a hash table and two queues WRITTEN FROM SCRATCH, with memory, Big O, and a comparison.

The structures are in `backend/structures/`, with NO built-in `Map`, `Set`, or `shift()` inside them. `structures.test.js` has 7 tests covering insert, search, update, delete, traversal, collisions, resizing, and empty or single-item edge cases. **ALL 7 TESTS PASS.**

| Structure                      | File            | Where the app uses it                                                                                                                                                  |
| ------------------------------ | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hash table (separate chaining) | `hash-table.js` | The Glossary search index (`backend/search-index.js`). It maps each word to the topics that contain it, so a search is a table lookup instead of a scan of every topic. |
| Array queue                    | `queue.js`      | Written for the comparison. The shifting is coded by hand so the cost is visible.                                                                                      |
| Linked-list queue              | `queue.js`      | The Recent activity list (`backend/activity.js`): new events go in at the back, and the oldest is removed from the front once there are more than 10.                  |

Run the tests with `node --test structures/structures.test.js` and the timing comparison with `node structures/benchmark.js`, both from the `backend` folder.

### Hash table

**HOW IT IS STORED IN MEMORY.** One array of buckets. Each bucket is empty or holds a chain of nodes (`key`, `value`, `next`). A hash function (djb2) turns a key into a number, and that number modulo the capacity picks the bucket. Keys that land in the same bucket (a COLLISION) share a chain. When entries divided by buckets goes above 0.75, the table doubles its buckets and re-inserts every node so the chains stay short.

| Operation                      | Big O                                                     |
| ------------------------------ | --------------------------------------------------------- |
| Insert, search, update, delete | O(1) average, O(n) worst case if every key collides       |
| Resize                         | O(n), but rare, so insert is O(1) amortized               |
| Traversal                      | O(capacity + n)                                           |
| Memory                         | O(capacity + n): the bucket array plus one node per entry |

**IN THE APP.** Building the search index is O(W), where W is the total number of words in all topics. Searching for one word is **O(1) AVERAGE**, and searching for k words is O(k x m), where m is the number of topics per word, because the lists are intersected. The index is rebuilt after any topic is added, edited, or deleted. Search matches WHOLE WORDS, and several words must ALL appear in the same topic.

### Queues

Both queues are first in, first out and have the same methods: `enqueue`, `dequeue`, `peek`, `find`, `remove`, `size`, and traversal.

- **ARRAY QUEUE:** the items sit side by side in one block of memory. Removing the front item means every other item moves one slot to the left, so `dequeue` is SLOW.
- **LINKED-LIST QUEUE:** each item is a separate node that points to the next one, and the queue keeps references to BOTH the head and the tail. Adding at the back and removing at the front never touch the other nodes. Each node stores an extra reference, so it uses more memory per item, and the nodes are not next to each other in memory.

| Operation         | Array queue           | Linked-list queue                 |
| ----------------- | --------------------- | --------------------------------- |
| enqueue           | O(1) amortized        | O(1)                              |
| dequeue           | **O(n)**              | **O(1)**                          |
| peek              | O(1)                  | O(1)                              |
| find              | O(n)                  | O(n)                              |
| remove (by value) | O(n)                  | O(n)                              |
| Memory            | O(n), packed together | O(n), plus one reference per item |

### Comparison: measured results

Time to enqueue n items and then dequeue all of them (`node structures/benchmark.js`), in milliseconds. Times vary by computer, and the smallest numbers include some start-up cost.

| n      | Array queue | Linked-list queue |
| ------ | ----------- | ----------------- |
| 1,000  | 2.71        | 0.81              |
| 5,000  | 20.09       | 0.86              |
| 20,000 | 142.10      | 0.93              |
| 50,000 | 1409.80     | 3.42              |

The array queue gets MUCH slower as n grows: 50 times more items made it ABOUT 520 TIMES SLOWER, which fits O(n squared) in total, because each of the n dequeues shifts up to n items. The linked-list queue stays close to a straight line because every dequeue is O(1).

**CONCLUSION.** The hash table makes word search fast because the cost does NOT depend on how many topics exist. For a queue, the LINKED LIST is the better choice when items are removed from the front often, which the activity list does on every change. The array queue is simpler and uses less memory per item, so it would be fine for a very small queue. The activity list is capped at 10 items, so either version would work today; I used the linked list because it stays fast if the cap is raised, and the benchmark shows why.

---

## Reflection

- What did I learn about moving from data files to a database and an API?
  I learned that the app shouldn't read its data from files directly. Moving the topics, resources, and centers into SQLite behind an API means every change goes through one place, and the data is still there after the app restarts. I also learned that a phone can't reach "localhost" on my computer, so the app needs my computer's network address. At first I typed my IP address in by hand and had to change it between home and class, so I made the app detect the address automatically.

- What was the hardest decision or weirdest/hardest bug, and how did I work through it?
  The hardest decision was what to build. I considered an app about top games or consoles, but I chose this one because it's personal to me and could help other people understand autism. The weirdest bug was the Home screen never loading data on my phone. It had its own hard-coded address with no "http://" and no port, so every request failed even though the API was running. I fixed it by making every screen use the same helper for the address.

- What would I add or change next?
  I would add a login and sign-up screen, because right now anyone can edit or delete the data. I would also add autism centers outside the Puget Sound area, since the map only covers western Washington.

## Credits

- Map data: © OpenStreetMap contributors. Map library: Leaflet.
- Weather: Open-Meteo (free, no key).
- Icons: Flaticon (Open Book, Info, and Compass free icons).
- Topic sources are listed on each Glossary topic.