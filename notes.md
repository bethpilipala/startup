# CS 260 Notes

[My startup - The Partial Pantry](https://thepartialpantry.click)

I love web programming :)

## Helpful links

- [MasteryLS](https://masteryls.com/course/1a8c01d0-5e9c-4a7c-8597-55bd5159967e/topic/84e8268d-0a0e-4c94-a9b1-34e31c78bb12)
- [Course instruction](https://github.com/webprogramming260)
- [Canvas](https://byu.instructure.com)
- [MDN](https://developer.mozilla.org)

## SSHing in

In the command prompt, type: **ssh -i /home/beth/keys/startup-prod.pem ubuntu@thepartialpantry.click**

## AWS

My IP address is: **54.209.61.50**

My domain name is: [thepartialpantry.click](http://thepartialpantry.click)

I've already had an AWS account and so my free tier has expired. I thought about just turning off my server when I don't need it, but the t2.nano EC2 instance costs about the same as the elastic ip address when not connecting to an instance. However, in the case that I move up to a t2.micro instance or above, I automated a startup/shutdown process for my EC2 instance using Amazon EventBridge and AWS Lambda.

* First I created an **IAM Role** for Lambda
  * Attached the policy AmazonEC2FullAccess
  * Named it EC2SchedulerRole
* Then in **Lambda** I created two functions
  * They are called StopFunction (to stop the instance) and StartFunction (to start it again)
  * Added an environment variable called INSTANCE_ID to each function that contains the EC2 instance id (i-xxxxxxxx)
    * **Important:** if the EC2 instance is changed (destroyed and then spun up), I will have to manually go in and change the environment variables to match the new EC2 instance id
  * Attached the EC2SchedulerRole IAM Role
* Schedule Events with **EventBridge**
  * Created 2 events, StopEC2Nightly and StartEC2Daily
  * Calls the Lambda functions I created
  * Stops at 12am MDT and starts at 7am MDT

To enable it, go into EventBridge and enable the two events.

This means that when I have it enabled, my website will be unreachable during the hours of 12-7am. But it will be cheaper for me.
In the future I could change this by completely restructuring how things work and use other Amazon services like Amplify Hosting, AWS Lambda, DynamoDB and Amazon Cognito (this will probably be after this class is ended).

Try this: CloudWatch Alarms (e.g., low CPU usage for N minutes) to trigger a stop function dynamically instead of fixed times.

## Caddy

I just followed the directions [here](https://github.com/webprogramming260/.github/blob/main/profile/webServers/https/https.md) and now my website is secure!

## HTML

Some notes about the process to deploy to [startup.thepartialpantry.click](https://startup.thepartialpantry.click):

To access the aws server via ssh: ssh -i /home/beth/keys/startup-prod.pem ubuntu@thepartialpantry.click

To deploy: ./deployFiles.sh -k /home/beth/keys/startup-prod.pem -h thepartialpantry.click -s startup

This is the part that I ran into the most issues with and took the most time on. I ran into quite a few issues deploying simon, and then my own startup.

Other than that, the html process was pretty straightfoward. I am already quite familiar and comfortable with it. This step is mostly just a rough draft step anyways to get general elements down and thought through, as it will be changed quite extensively later on.

## CSS

I am also alrady familiar with css, so this was fun to implement. I created a color scheme of greens and terrecotta that I can use in all of my elements.

One note is that I added a sort menu to my ingredient tables, but it is not functional. I think I might be able to add the functionality in a later phase? If not, I need to go back and implement this.

Also another thing that I think(?) I might be able to implement later on is the fact that the sort menus don't close upon an outside click and that needs to happen. So that's another thing I need to be aware of in later phases.

## React Part 1: Routing

I worked on a large codebase during an internship, and they never hardcoded their strings, but used variables for them in each of the .jsx files. This way too, if I ever want to add translation ability, it would be easy to move from en.js to es.js to deu.js, etc. Of course for now I only want it in english. I would need to figure out how translation works if I'm pulling information in english from an api endpoint, but that is of little concern at the present moment.

## React Part 2: Reactivity

The app now has a small localStorage service in `src/services/storage.js`. It provides JSON-based get, set, and remove helpers, and seeds pantry ingredients and the existing sample recipes the first time the app starts. The seed checks for missing keys, so returning users' saved data is not overwritten. The UI still uses its existing static data for now; the next step is to connect page state to this storage service.

The login page is now a mock client-side flow: users enter an email and password, but the password is never persisted or checked against a server. Only a display name/email is stored in localStorage. The `/ingredients` and `/userhome` routes redirect to login when signed out, then return to the requested route after successful mock sign-in. Logout clears the local user record. This is demo-only authentication, not security.

The Ingredients page now loads its pantry list from localStorage, saves changes with an effect, and supports adding, editing, and deleting ingredients. Each ingredient has a category and last-updated date. The existing sort menus now sort both category tables by name or last-updated date. Ingredient names are kept unique (case-insensitive) so editing and deleting reliably target one record.

Recipe discovery now filters the sample recipe catalog by category or search text using URL query parameters. Recipe cards open a shared recipe detail route. Recipe detail pages compare the recipe's ingredient names with pantry items and show a count plus the unmatched recipe ingredients. Random Recipe picks from available sample recipes and has a Try another button. The featured recipe is selected by calendar day and is shown consistently on both Home and Recipe of the Day. The current catalog only has two recipes, so most categories correctly show no matches until more recipe data is added.

Recipe favorites are stored in localStorage under a key scoped to the signed-in email, so separate demo accounts have independent saved recipe lists. Signed-in users can save or remove a recipe from any recipe detail route. My Pantry greets the signed-in user, shows the current pantry item count, and displays saved recipes as links back to their detail pages. These are local browser demo data, not synced between devices.

The home page includes a simulated community activity feed. A `useEffect` interval adds a canned sample event every ten seconds and cleans up the timer when the component unmounts. The feed is explicitly labeled demo data; replace the interval source with a WebSocket or service endpoint when live activity is available.

Recipe detail pages now record recently viewed recipe IDs in localStorage. The list is ordered from most recent to oldest, avoids duplicate IDs, and is capped at five entries. The Recipes page resolves those IDs against the current catalog and presents matching recipe cards.

Recipe category and search selection now navigate to `/recipes/results` rather than rendering results inline on the Recipes landing page. The results view has a back-to-recipes link and reusable `RecipeResultCard` components, sized in a 2-column mobile / 4-column desktop grid like the category tiles. Recently viewed cards now live in a compact horizontal banner at the bottom of the landing page.

Pantry freshness reminders are calculated from each ingredient's last-updated date. Refrigerated items are flagged at seven days and shelf-stable items at thirty days; selecting Mark updated refreshes the date and removes the reminder. Missing, invalid, or future dates are not treated as overdue.

Recipe details include a Mark as made flow. Since the sample app does not track exact recipe quantities against pantry quantities, users confirm which matched ingredients they have used up. Only checked ingredients are removed from localStorage; unchecked ingredients are preserved. The recipe detail updates its pantry match after confirmation.

Recipe detail pages can scale ingredient quantities and serving counts to half, original, or double. Amounts without a leading numeric quantity remain unchanged. The page also offers the Screen Wake Lock API when available; the toggle reports unsupported or failed requests, and an active lock is released when leaving the recipe page.

## Startup Service

The backend lives in `service/` (Express on port 4000, its own `package.json`). Vite proxies `/api` to it during development. Accounts use bcrypt-hashed passwords and an httpOnly auth cookie, and ingredients, favorites, and recently viewed recipe IDs are exposed as endpoints that require that cookie. All of this is now persisted in MongoDB Atlas.

## WebSocket Implementation

Added real-time communication to the startup using WebSocket (ws library).

**Backend changes:**
- Installed `ws` package for WebSocket support
- Converted Express app to run on HTTP server with WebSocket listener
- Implemented connection, message, disconnect, and error event handlers
- Messages are broadcast to all connected clients
- Connection state is logged for debugging

**Frontend changes:**
- Created `src/services/websocket.js` service with connection and messaging utilities
- Implemented automatic reconnection logic (5 retry attempts with 3-second delays)
- Updated ActivityFeed component to connect to WebSocket on mount
- Messages received from server are displayed as new activity items
- Maintains fallback to simulated activities during development

**Configuration:**
- Updated `vite.config.js` to proxy WebSocket requests during development
- Added WebSocket proxy rules for real-time communication debugging
- Configured `ws: true` on proxy targets to enable WebSocket upgrade

**UI/Branding:**
- Added developer name (Beth Pilipala) to header
- Added prominent GitHub repository link to header
- Styled header with professional layout and hover effects
- Proper security attributes on external links (noopener, noreferrer)

**Key learnings:**
- WebSocket connections require proper proxy configuration during development
- Reconnection logic is essential for handling network interruptions
- Broadcasting messages ensures all connected clients see real-time updates
- Connection status indicators help users understand app state

## Startup DB - MongoDB Integration

### MongoDB Atlas Setup
- Created a MongoDB Atlas account and cluster on the free tier (M0)
- Generated a connection string with username and password credentials
- Stored the connection string in `service/dbConfig.json` (git-ignored for security)
- Created `service/dbConfig.example.json` as a template for other developers

### Database Implementation
- **Installed MongoDB driver**: Added `mongodb` npm package to `service/package.json`
- **Connection**: Service loads connection string from `dbConfig.json` on startup and connects asynchronously
- **Database name**: `startup-db`
- **Collections**: Users collection stores all account and user data

### Users Collection Schema
Each user document contains:
- `email`: Unique, normalized (trimmed and lowercase)
- `password`: Bcrypt-hashed with 10 salt rounds
- `token`: Session token for authentication (stored in httpOnly cookie)
- `ingredients`: Array of pantry items with name, quantity, category, and updatedAt timestamp
- `favorites`: Array of saved recipe IDs
- `recentlyViewed`: Array of recently viewed recipe IDs (capped at 5)

### Database Indexes
- Unique index on `email` field (prevents duplicate accounts)
- Regular index on `token` field (speeds up authentication lookups)

### Authentication Flow with MongoDB
1. **Registration**: Hash password with bcrypt → Insert user document into MongoDB
2. **Login**: Query MongoDB by email → Compare hashed password → Generate token → Store token in user document
3. **Verification**: Query MongoDB by token from cookie → Return user data
4. **Logout**: Remove token from user document in MongoDB

### Async/Await Implementation
- All database operations use async/await pattern
- Functions like `findUser()`, `createUser()`, and middleware `verifyAuth()` are async
- Updated all endpoints to handle async operations correctly
- Database operations are non-blocking and don't freeze the server

### Key Learning Points
- **Never commit credentials**: Store `dbConfig.json` in `.gitignore`
- **Persistence is automatic**: Data survives service restarts (unlike in-memory storage)
- **Connection pooling**: MongoDB driver manages connection pool efficiently
- **Error handling**: Connection errors logged at startup; failed queries return proper HTTP status codes
- **Scalability**: MongoDB Atlas handles load automatically on free tier; can upgrade later
- **Security**: Passwords hashed server-side; tokens are cryptographic UUIDs; auth cookie is httpOnly and secure

### Testing
- Verified MongoDB connection with successful "Connected to MongoDB" message on startup
- Tested health check endpoint (`/api/health`) returns `{"status":"ok"}`
- Confirmed data persists across service restarts (stopped and restarted service, data remained)
- Ready for registration, login, and logout flows with database persistence

### Production Deployment
- Same `dbConfig.json` file needed on production server
- Instructions provided in deployment script to set up credentials
- dbConfig.example.json guides the setup process
- Each environment (dev, staging, prod) uses its own MongoDB cluster or separate connection string

Express serves the frontend from `public` in the deployment working directory. Client-side routes fall back to `index.html`, while missing assets and unknown API routes return 404 rather than the frontend page. The production Vite build was verified locally in that layout; deployment to the server is still pending.

Registration, login, and logout call the Express service. On page load the frontend checks `/api/user/me` before opening protected pages; a 401 means the user is signed out, while connection errors are displayed with a retry option. Passwords are limited to 72 UTF-8 bytes because bcrypt only processes the first 72 bytes. Signed-in ingredients, favorites, and recently viewed recipes now use the protected service endpoints and are separate per account. Signed-out visitors keep a browser-only recent list.

The first account to sign in on an existing browser imports its shared ingredient and recent lists into the service; each account can also import its own old browser favorites. The original browser data is not deleted. Imports merge rather than overwrite existing account data, and a browser marker prevents repeated imports. New accounts start with empty lists. Because the data is now persisted in MongoDB, this data is preserved across all sessions and devices (once cross-device sync is implemented).

### Spoonacular API (third-party recipes)

The Recipes page searches both the hardcoded recipes and Spoonacular, and maps the existing category tiles to Spoonacular dish types. Hardcoded matches remain available if the Spoonacular request fails, with the error shown separately. Search cards open their recipe details; missing times, ingredients, instructions, and tags are hidden. Recently viewed and favorite lists can resolve both Spoonacular IDs and existing sample recipe IDs. Random Recipe chooses between the two sources. Recipe of the Day alternates sources by local calendar day and saves the selection in the browser so the Home and detail pages agree; different browsers can show different Spoonacular selections.

Recipe search and API-backed details use `src/services/spoonacular.js`, which calls the API from the frontend and maps each response into the recipe shape the components already use. The API has limits that shape how the app behaves:

- **Quota and rate limits.** Requests consume points, and the allowance and cost depend on the Spoonacular plan and endpoint. A quota or rate limit error is shown instead of a blank screen. To reduce repeat requests, responses are cached in localStorage for 24 hours, keyed by request URL. Random API selections are not cached; Recipe of the Day saves one selection per local date.
- **The API key is visible in the browser.** The assignment requires the frontend to call the third-party service, so the key ships in the JavaScript bundle (`VITE_SPOONACULAR_KEY` in the git-ignored `.env.local`). Anyone can copy it and use up my quota. The key must never be committed, and the key has to be present when the frontend is built for deployment.
- **Missing or inconsistent fields.** Many recipes have no prep or cook time, only a total time, and some have no step-by-step instructions. Those fields come through as empty strings or an empty list, so the detail page has to hide or label what is missing instead of assuming it exists.
- **Ingredient groups.** The mapper currently places Spoonacular ingredients in one "Ingredients" group, so the detail page does not preserve groups such as "Hollandaise Sauce".
- **Categories are dish types, not my fixed list.** Spoonacular's dish types (such as "side dish" and "main course") don't line up exactly with my category tiles (Breakfast, Dinner, Soups & Salads, and so on). The category search passes a `type` and some categories may need to be mapped or renamed. A recipe can also belong to several dish types.
- **Recipe IDs are numbers, not slugs.** The app stores Spoonacular IDs as strings. Existing sample recipe IDs like `eggs-benedict` are still resolved locally, and the backend accepts both strings and numbers.
- **Descriptions are HTML summaries.** Spoonacular summaries are not displayed; hardcoded recipe descriptions remain visible.
- **Search is limited.** Results are capped per request (12 for now), and no results, a failed request, and an exhausted quota need different messages.
- **Terms of use.** The free plan requires attributing Spoonacular, so a credit link should appear in the app.
- **No ingredient matching offline.** Pantry matching on the detail page compares text strings, so it only works after the recipe has loaded from the API.

## General Notes

---

## Things I want to include

I want to implement a reminder system for users to update their ingredients. If its been say a week for their fresh ingredients, a month for shelf stable, or something like that. Also inclide a button or something so when you make something, you can mark it as made and it will automatically update your pantry.

Recently viewed recipes in a section on the main recipes page.

On an individual recipe's page, have a toggle button to keep the screen awake (if working on a recipe at the time). Also options to multiply the recipe or cut it in half (like allrecipes does).

More interactivity with the user. The ability to add comments, and add a profile picture that will appear with their comments. In the profile you can adjust your name, other personal info, etc.

Include a feature to add your own recipes.

Have to make sure that water and or ice is always included.


---

### Midterm Study Guide

---

### 1. In the following code, what does the `<link>` element do?

It links external resources to an HTML document — most often an external CSS stylesheet.

Example:

```html
<link rel="stylesheet" href="src/styles/base.css">
```

This tells the browser to load and apply the styles from `src/styles/base.css`.

---

### 2. In the following code, what does a `<div>` tag do?

It defines a division or section in an HTML document. It’s a block-level container used to group elements for styling or scripting.

---

### 3. In the following code, what is the difference between the `#title` and `.grid` selector?

* `#title` selects an element with the **id** `title`.
* `.grid` selects **all elements** with the **class** `grid`.

---

### 4. In the following code, what is the difference between `padding` and `margin`?

* **Padding**: Space **inside** the element’s border (between content and border).
* **Margin**: Space **outside** the border (between the element and others).

---

### 5. Given this HTML and CSS, how will the images be displayed using flex?

Images inside a flex container will align according to the container’s flex properties — for example:

* `display: flex;` makes them align in a row by default.
* `justify-content` controls horizontal spacing.
* `align-items` controls vertical alignment.

---

### 6. What does the following padding CSS do?

```css
padding: 10px 20px;
```

Adds:

* 10px padding **top and bottom**
* 20px padding **left and right**

---

### 7. What does the following code using arrow syntax function declaration do?

```js
const add = (a, b) => a + b;
```

Defines a function that takes two arguments `a` and `b`, and returns their sum.

---

### 8. What does the following code using `map` with an array output?

```js
const nums = [1, 2, 3];
const doubled = nums.map(n => n * 2);
console.log(doubled);
```

Output:

```
[2, 4, 6]
```

---

### 9. What does the following code output using `getElementById` and `addEventListener`?

```js
document.getElementById("btn").addEventListener("click", () => {
  console.log("Clicked!");
});
```

When the element with id `"btn"` is clicked, it logs `"Clicked!"` to the console.

---

### 10. What does the following line of JavaScript do using a `#` selector?

```js
document.querySelector("#title");
```

Selects the first element in the document with the id `title`.

---

### 11. Which of the following are true? (Mark all that are true about the DOM)

* The DOM represents the structure of an HTML document as a tree.
* JavaScript can modify elements in the DOM.
* The DOM updates dynamically as the page changes.

---

### 12. By default, the HTML `<span>` element has a default CSS `display` property value of:

`inline`

---

### 13. How would you use CSS to change all the `div` elements to have a background color of red?

```css
div {
  background-color: red;
}
```

---

### 14. How would you display an image with a hyperlink in HTML?

```html
<a href="https://example.com">
  <img src="image.jpg" alt="Example">
</a>
```

---

### 15. In the CSS box model, what is the ordering of the box layers starting at the inside and working out?

**Content → Padding → Border → Margin**

---

### 16. Given the following HTML, what CSS would you use to set the text "trouble" to green and leave the "double" text unaffected?

HTML:

```html
<p>double <span id="trouble">trouble</span></p>
```

CSS:

```css
#trouble {
  color: green;
}
```

---

### 17. What will the following code output when executed using a for loop and console.log?

```js
for (let i = 0; i < 3; i++) {
  console.log(i);
}
```

Output:

```
0
1
2
```

---

### 18. How would you use JavaScript to select an element with the id of “byu” and change the text color of that element to green?

```js
document.getElementById("byu").style.color = "green";
```

---

### 19. What is the opening HTML tag for:

* Paragraph → `<p>`
* Ordered list → `<ol>`
* Unordered list → `<ul>`
* Second level heading → `<h2>`
* First level heading → `<h1>`
* Third level heading → `<h3>`

---

### 20. How do you declare the document type to be HTML?

```html
<!DOCTYPE html>
```

---

### 21. What is valid JavaScript syntax for `if`, `else`, `for`, `while`, `switch` statements?

**if / else**

```js
if (x > 0) {
  console.log("Positive");
} else {
  console.log("Non-positive");
}
```

**for**

```js
for (let i = 0; i < 5; i++) { ... }
```

**while**

```js
while (condition) { ... }
```

**switch**

```js
switch(value) {
  case 1: ...; break;
  default: ...;
}
```

---

### 22. What is the correct syntax for creating a JavaScript object?

```js
const person = {
  name: "Alice",
  age: 25
};
```

---

### 23. Is it possible to add new properties to JavaScript objects?

✅ Yes, for example:

```js
person.city = "Provo";
```

---

### 24. If you want to include JavaScript on an HTML page, which tag do you use?

```html
<script src="script.js"></script>
```

---

### 25. Given the following HTML, what JavaScript could you use to set the text "animal" to "crow" and leave the "fish" text unaffected?

HTML:

```html
<p id="animal">fish</p>
```

JavaScript:

```js
document.getElementById("animal").textContent = "crow";
```

---

### 26. Which of the following correctly describes JSON?

JSON (JavaScript Object Notation) is a **lightweight data-interchange format** that uses **key-value pairs** and arrays, similar to JavaScript objects.

Example:

```json
{
  "name": "Alice",
  "age": 25
}
```

---

### 27. What does the console command `chmod`, `pwd`, `cd`, `ls`, `vim`, `nano`, `mkdir`, `mv`, `rm`, `man`, `ssh`, `ps`, `wget`, `sudo` do?

| Command | Description                        |
| ------- | ---------------------------------- |
| `chmod` | Change file permissions            |
| `pwd`   | Print working directory            |
| `cd`    | Change directory                   |
| `ls`    | List directory contents            |
| `vim`   | Open file in Vim editor            |
| `nano`  | Open file in Nano editor           |
| `mkdir` | Create a new directory             |
| `mv`    | Move or rename files               |
| `rm`    | Remove files or directories        |
| `man`   | Display manual pages               |
| `ssh`   | Connect to remote machine securely |
| `ps`    | Show active processes              |
| `wget`  | Download files from the web        |
| `sudo`  | Execute command as superuser       |

---

### 28. Which of the following console commands creates a remote shell session?

`ssh`

---

### 29. Which of the following is true when the `-la` parameter is specified for the `ls` console command?

It lists **all files**, including hidden ones (`-a`), in **long format** (`-l`).

---

### 30. Which of the following is true for the domain name `banana.fruit.bozo.click`?

* **Top-level domain (TLD):** `click`
* **Root domain:** `bozo.click`
* **Subdomain:** `banana.fruit`

---

### 31. Is a web certificate necessary to use HTTPS?

Yes. HTTPS requires a valid SSL/TLS certificate.

---

### 32. Can a DNS A record point to an IP address or another A record?

No. A DNS A record points **only to an IP address**, not to another A record.

---

### 33. Port 443, 80, 22 is reserved for which protocol?

| Port | Protocol |
| ---- | -------- |
| 443  | HTTPS    |
| 80   | HTTP     |
| 22   | SSH      |

---

### 34. What will the following code using Promises output when executed?

```js
new Promise(resolve => resolve("done")).then(console.log);
```

Output:

```
done
```

---
