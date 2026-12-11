# The Partial Pantry

[startup.thepartialpantry.click](https://startup.thepartialpantry.click/)

[My Notes](notes.md)

## Startup Service progress

- Recipe search and category results include both Spoonacular and hardcoded recipes. Recipe cards open their details, and favorites and recently viewed support both sources.
- Set `VITE_SPOONACULAR_KEY` in a git-ignored `.env.local` before starting or building the frontend. Because the browser calls Spoonacular directly, the key is visible to visitors.
- Random Recipe can select either a hardcoded recipe or a Spoonacular recipe. Recipe of the Day alternates between the two sources by local calendar day and is saved in each browser so the home and detail pages agree. The frontend uses the Express service for authentication and signed-in pantry ingredients, favorites, and recently viewed recipes. The service now persists all data in MongoDB Atlas.

For local development, run `node service/index.js` and `npm run dev` in separate terminals, then open the Vite URL on `localhost`. Make sure MongoDB Atlas is set up and the connection string is configured in `service/dbConfig.json`.

Recipe Finder is an application that lets users browse recipes as well as add their own. But beyond being a simple recipe database, the user can enter what ingredients they currently have in their house and the Recipe Finder will spit out recipes that contain only those ingredients. Users can create an account, save recipes, create recipes, and record what ingredients they have. Some ingredients, like spices, cans or other dry goods, will be in a section that is more permanant so that the user doesn't have to input them every time, but will frequently ask for updates regarding ingredients such as fresh fruits and vegetables. After making the recipe the user can mark the recipe as made and the website will prompt the user to remove used ingredients.


## 🚀 Specification Deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] Proper use of Markdown
- [x] A concise and compelling elevator pitch
- [x] Description of key features
- [x] Description of how you will use each technology
- [x] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references.

### Elevator pitch

Have you ever stared at your fridge full of food and still thought, 'What's for dinner?' You come up with an idea, only to realize you're missing a key ingredient. That's where Recipe Finder comes in. Simply enter the ingredients you already have, and we'll instantly suggest recipes you can make right now—no last-minute grocery runs and no dinner stress. Recipe Finder has got your back!

### Design
<img src="public/images/initial_design.png" alt="initial design of the website" style="width:500px;"/>

```mermaid
sequenceDiagram
    actor User as User
    participant Website as Website
    participant Database as Database

    %% Browsing without login
    User->>Website: Open Home Page
    Website-->>User: Show navigation & dropdown

    User->>Website: View About Page
    Website-->>User: Display info text

    User->>Website: View Recipes Page
    Website->>Database: Fetch recipe list
    Database-->>Website: Return recipes
    Website-->>User: Show recipes + search bar

    User->>Website: Use Ingredient Search
    Website->>Database: Search recipes by ingredients
    Database-->>Website: Return matching recipes
    Website-->>User: Show filtered recipes

    %% Profile requires login
    User->>Website: Click Profile Page
    Website-->>User: Show Profile Page (if logged in)
    Website-->>User: Redirect to Login (if not logged in)

    User->>Website: Enter login credentials
    Website->>Database: Verify login
    Database-->>Website: Success/Failure
    Website-->>User: Show Profile Page (if success)

```

```mermaid
flowchart TD
    %% Main pages
    A[Home Page]
    B[About Page]
    C[Recipes Page]
    D[Ingredient Search Page]
    E[Profile Page]
    F[Login Page]

    %% Dropdown menu
    M[Navigation Menu]

    %% Navigation menu links
    M --> A
    M --> B
    M --> C
    M --> D
    M --> E

    %% Page connections
    A --> M
    B --> M
    C --> M
    D --> M
    E --> M
    F --> M

    %% Profile login logic
    E -->|If logged in| G[Profile Page Content]
    E -->|If NOT logged in| F[Login Page]
    F -->|Successful login| G
    F -->|Back to Home| A
```

### Key features

- Secure login
- Side panel pull out with links to pages
- Recipe page that the user can browse or use a search by name
- Ingredient search page that pulls recipes based on their ingredients
- Users can save recipes
- Users can create new recipes

### Technologies

I am going to use the required technologies in the following ways.

- **HTML** - Uses correct HTML structure for application. Multiple HTML pages. Hyperlinks to choice artifact.
- **CSS** - Application styling that looks good on different screen sizes, uses good whitespace, color choice and contrast.
- **React** -  Provides login, recipe displays, and use of React for routing and components.
- **Service** - Backend service with endpoints for:
  - login
  - retrieving recipes
  - creating recipes
  - adding ingredients to pantry
  - will use the Spoonacular Food API to retrieve recipe information and search for recipes based on ingredients. When a user enters the ingredients they have available, the backend will send a request to Spoonacular and use the returned recipes to find recipes that can be made with those ingredients. Recipe information such as the recipe name, ingredients, instructions, and images can then be displayed in the application. This will allow Recipe Finder to use a real external recipe database rather than relying entirely on recipes stored in its own database.
- **DB/Login** - Store users, recipes, and user ingredients in database. Register and login users. Credentials securely stored in database.
- **WebSocket** - Recipes are displayed on the website, including a recipe of the day on the home page.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Server deployed and accessible with custom domain name** - [My server link](https://thepartialpantry.click).

## 🚀 HTML deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **HTML pages** - Created the home, about, recipes, ingredients, login, and user home pages for the application.
- [x] **Proper HTML element usage** - Each page includes valid document structure and uses elements like BODY, HEADER, NAV, MAIN, and FOOTER.
- [x] **Links** - Added navigation links between pages so users can move through the app.
- [x] **Text** - Added application text and content to each page.
- [x] **3rd party API placeholder** - Added a Recipe of the Day section on the Home page identifying the future Spoonacular API integration.
- [x] **Images** - Added placeholder image content to the site.
- [x] **Login placeholder** - Added a login page and a user-home flow for the login placeholder experience.
- [x] **DB data placeholder** - Added sample pantry records with food, quantity, and last-updated fields. These represent data that will eventually be loaded from the database.
- [x] **WebSocket placeholder** - Added a live vote updates section on the recipe page that will eventually display real-time WebSocket updates.

## 🚀 CSS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Header, footer, and main content body** - Styled the page header and footer and added a centered, constrained main content layout with consistent section spacing.
- [x] **Navigation elements** - Styled navigation links, hover and current-page states, and responsive spacing.
- [x] **Responsive to window resizing** - Added 700px and 420px breakpoints plus reduced-motion adjustments for page layout, navigation, forms, tables, and recipe categories.
- [x] **Application elements** - Styled buttons, forms, search, recipe category tiles and tags, ingredient tables, and sorting menus.
- [x] **Application text content** - Added typography hierarchy, text spacing, list styling, link states, and visible keyboard focus indicators.
- [x] **Application images** - Placeholder images have been replaced with real images and they have all been formatted to fit within their respective elements.

## 🚀 React part 1: Routing deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Bundled using Vite** - The application is built and served using Vite, with React components compiled from `src/` into the production bundle.
- [x] **Components** - The UI is broken into reusable components (`Header`, `Footer`, `Navigation`, `RecipeCard`, `RecipeList`, `CategoryCard`, `IngredientsList`, etc.) organized under `src/components/`, with each page composed from these pieces.
- [x] **Router** - Added client-side routing with React Router (`BrowserRouter`, `Routes`, `Route`) in `App.jsx`, covering Home, About, Recipes, Ingredients, Login, UserHome, Random Recipe, and Recipe of the Day pages, with unmatched routes redirecting to Home.

## 🚀 React part 2: Reactivity deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **All functionality implemented or mocked out** - Implemented and tested the interactive React flows: localStorage seed data; mock authentication with protected pantry routes; pantry ingredient add, edit, delete, sorting, and freshness reminders; dedicated recipe search/category results pages with clickable recipe cards; pantry ingredient matching; a mark-as-made flow to remove confirmed used-up pantry ingredients; serving-size scaling; a screen wake-lock toggle where supported; random recipe selection; a date-based featured recipe; per-account saved recipes; recently viewed recipes; and a simulated live activity feed. Recipe and account data are local browser mocks; the sample recipe catalog currently contains two recipes, so some categories have no results.
- [x] **Hooks** - Used `useState` for controlled forms, filters, pantry data, favorites, and other interactive UI state. Used `useEffect` to persist pantry changes, record recently viewed recipes, update the random recipe page title, manage the simulated activity interval, and clean up timers and screen wake locks. Recipe search is reflected in the URL, and app-level authentication state initializes from localStorage.

## 🚀 Service deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Node.js/Express HTTP service** - Created a separate Express service in `service/` that defaults to port 4000, with its own dependencies.
- [x] **Static middleware for frontend** - Express serves files from `public` and falls back to the frontend for client-side routes. Tested the actual Vite build locally in the deployment layout; production deployment still needs to be verified.
- [x] **Calls to third party endpoints** - The frontend calls Spoonacular for recipe search, details, random recipes, and Recipe of the Day. Hardcoded recipes remain available alongside API recipes.
- [x] **Backend service endpoints** - Added `/api/health`, authentication endpoints, and protected ingredients, favorites, and recently viewed endpoints. Data is held in memory and resets when the service restarts.
- [x] **Frontend calls service endpoints** - The frontend calls the Express authentication endpoints, restores sessions through `/api/user/me`, and loads and saves signed-in users' ingredients, favorites, and recently viewed recipes through protected endpoints. Signed-out visitors retain a separate browser-only recently viewed list.
- [x] **Supports registration, login, logout, and restricted endpoint** - Connected the account form and logout button to the service, which hashes passwords using bcrypt and protects `/api/user/me` with an authentication cookie. Tested registration, login, logout, protected access, and session restoration locally. Accounts are in memory until a database is added.


## 🚀 DB deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Stores data in MongoDB** - Replaced all in-memory data storage with MongoDB persistence. User ingredients, favorites, and recently viewed recipes are now stored in MongoDB Atlas and persist across service restarts. The `/api/ingredients`, `/api/favorites`, `/api/recent`, and `/api/data/import` endpoints all read from and write to MongoDB collections.

- [x] **Stores credentials in MongoDB** - User credentials (email and hashed passwords) are now stored in MongoDB. Registration and login endpoints query the MongoDB users collection to authenticate users. Passwords are hashed using bcrypt with 10 salt rounds before storage. Tokens are stored in the database and validated against the users collection on each protected request.

### Implementation Details

**MongoDB Setup:**
- Created `service/dbConfig.json` with MongoDB Atlas connection string and database name
- Installed `mongodb` npm package for Node.js driver
- Connection string is loaded from dbConfig.json at startup

**Data Persistence:**
- **Users Collection**: Stores user accounts with email, hashed password, session token, and user data
  - Unique index on `email` field to prevent duplicate accounts
  - Index on `token` field for fast authentication lookups
- **User Data Structure**: Each user document contains:
  - `email`: Normalized email address (trimmed and lowercase)
  - `password`: Bcrypt-hashed password
  - `token`: Session token for authentication
  - `ingredients`: Array of pantry items with name, quantity, category, and updatedAt
  - `favorites`: Array of recipe IDs marked as favorites
  - `recentlyViewed`: Array of recently viewed recipe IDs (limited to 5)

**Authentication Flow:**
1. Registration: User submits email/password → password hashed → user document inserted into MongoDB
2. Login: User submits credentials → query MongoDB for user by email → compare password hash → generate session token → store token in database
3. Protected Routes: Cookie contains token → query MongoDB to find user with that token → verify token exists and is valid
4. Logout: Delete token from user document in MongoDB

**Testing:**
- Verified MongoDB connection on startup with successful connection message
- Health check endpoint working correctly
- Backend service persists and retrieves data across restarts
- All authentication and data endpoints updated to work asynchronously with MongoDB queries

## 🚀 WebSocket deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Backend listens for WebSocket connection** - Installed `ws` package and created HTTP server with WebSocket listener. Handles connection, message, disconnect, and error events. Tracks all connected clients and broadcasts messages to all.
- [x] **Frontend makes WebSocket connection** - Created `src/services/websocket.js` service that establishes WebSocket connection to backend. Implements automatic reconnection logic (5 retry attempts). Connection status is logged for debugging.
- [x] **Data sent over WebSocket connection** - Frontend can send messages via `sendMessage()` function. Backend receives messages and broadcasts them to all connected clients in JSON format.
- [x] **WebSocket data displayed** - Activity feed component displays real-time messages from other users. Shows connection status indicator ("🟢 Live updates enabled") when WebSocket is active. Activity list updates live as messages are received.
- [x] **Application is fully functional** - WebSocket infrastructure is complete and working. Activity feed shows honest, real-time updates from actual user activity (no fake demo data). Vite proxy configured for development WebSocket communication. App deployed to production at https://startup.thepartialpantry.click
