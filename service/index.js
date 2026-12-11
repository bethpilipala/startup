const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const uuid = require('uuid');
const path = require('node:path');
const { MongoClient } = require('mongodb');
const WebSocket = require('ws');
const http = require('http');

const app = express();
const port = process.argv.length > 2 ? process.argv[2] : 4000;
const authCookieName = 'token';

// MongoDB configuration
let db;
const dbConfig = require('./dbConfig.json');

app.use(express.json());
app.use(cookieParser());

const apiRouter = express.Router();
app.use('/api', apiRouter);
app.use(express.static('public'));

apiRouter.get('/health', (_req, res) => {
  res.send({ status: 'ok' });
});

apiRouter.post('/auth/create', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!validCredentials(email, password)) {
    return res.status(400).send({ msg: 'Enter an email and a password of at most 72 UTF-8 bytes.' });
  }
  if (await findUser('email', email)) {
    return res.status(409).send({ msg: 'Existing user' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  if (await findUser('email', email)) {
    return res.status(409).send({ msg: 'Existing user' });
  }
  const user = await createUser(email, passwordHash);
  setAuthCookie(res, user.token);
  res.send({ email: user.email });
});

apiRouter.post('/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!validCredentials(email, password)) {
    return res.status(400).send({ msg: 'Enter an email and a password of at most 72 UTF-8 bytes.' });
  }
  const user = email ? await findUser('email', email) : null;
  if (user && (await bcrypt.compare(password ?? '', user.password))) {
    user.token = uuid.v4();
    await db.collection('users').updateOne({ _id: user._id }, { $set: { token: user.token } });
    setAuthCookie(res, user.token);
    return res.send({ email: user.email });
  }
  res.status(401).send({ msg: 'Unauthorized' });
});

apiRouter.delete('/auth/logout', async (req, res) => {
  const user = await findUser('token', req.cookies[authCookieName]);
  if (user) {
    await db.collection('users').updateOne({ _id: user._id }, { $unset: { token: '' } });
  }
  res.clearCookie(authCookieName);
  res.status(204).end();
});

// Returns the current user; also serves as the simplest auth-protected endpoint.
apiRouter.get('/user/me', verifyAuth, (req, res) => {
  res.send({ email: req.user.email });
});

apiRouter.post('/data/import', verifyAuth, async (req, res) => {
  const { ingredients, favorites, recent } = req.body ?? {};
  if (!isIngredientList(ingredients) || !isIdList(favorites) || !isIdList(recent)) {
    return res.status(400).send({ msg: 'Invalid imported data' });
  }
  
  const existingNames = new Set(req.user.ingredients.map((item) => item.name.trim().toLowerCase()));
  const newIngredients = ingredients.filter((item) => {
    const name = item.name.trim().toLowerCase();
    if (existingNames.has(name)) return false;
    existingNames.add(name);
    return true;
  });
  
  const updatedIngredients = [...req.user.ingredients, ...newIngredients];
  const updatedFavorites = [...new Set([...req.user.favorites.map(String), ...favorites.map(String)])];
  const updatedRecent = [...new Set([...req.user.recentlyViewed.map(String), ...recent.map(String)])].slice(0, 5);
  
  await db.collection('users').updateOne(
    { _id: req.user._id },
    {
      $set: {
        ingredients: updatedIngredients,
        favorites: updatedFavorites,
        recentlyViewed: updatedRecent,
      }
    }
  );
  
  res.send({ ingredients: updatedIngredients, favorites: updatedFavorites, recent: updatedRecent });
});

apiRouter.get('/ingredients', verifyAuth, (req, res) => {
  res.send(req.user.ingredients);
});

apiRouter.put('/ingredients', verifyAuth, async (req, res) => {
  if (!isIngredientList(req.body)) {
    return res.status(400).send({ msg: 'Ingredients must be a valid list' });
  }
  await db.collection('users').updateOne({ _id: req.user._id }, { $set: { ingredients: req.body } });
  res.send(req.body);
});

apiRouter.get('/favorites', verifyAuth, (req, res) => {
  res.send(req.user.favorites);
});

apiRouter.put('/favorites', verifyAuth, async (req, res) => {
  if (!isIdList(req.body)) {
    return res.status(400).send({ msg: 'Favorites must be a list of recipe IDs' });
  }
  await db.collection('users').updateOne({ _id: req.user._id }, { $set: { favorites: req.body } });
  res.send(req.body);
});

apiRouter.get('/recent', verifyAuth, (req, res) => {
  res.send(req.user.recentlyViewed);
});

apiRouter.put('/recent', verifyAuth, async (req, res) => {
  if (!isIdList(req.body)) {
    return res.status(400).send({ msg: 'Recently viewed must be a list of recipe IDs' });
  }
  await db.collection('users').updateOne({ _id: req.user._id }, { $set: { recentlyViewed: req.body } });
  res.send(req.body);
});

apiRouter.use((_req, res) => {
  res.status(404).send({ msg: 'API endpoint not found' });
});

function isIdList(value) {
  return Array.isArray(value) && value.every((id) => typeof id === 'string' || typeof id === 'number');
}

function isIngredientList(value) {
  return Array.isArray(value) && value.every((item) =>
    item && typeof item.name === 'string' && item.name.trim()
    && typeof item.quantity === 'string' && item.quantity.trim()
    && ['shelf-stable', 'refrigerated'].includes(item.category)
    && (item.updatedAt === undefined || typeof item.updatedAt === 'string'));
}

function validCredentials(email, password) {
  return typeof email === 'string' && email.trim().length > 0
    && typeof password === 'string' && password.length > 0
    && Buffer.byteLength(password, 'utf8') <= 72;
}

async function createUser(email, passwordHash) {
  const user = {
    email: normalizeEmail(email),
    password: passwordHash,
    token: uuid.v4(),
    ingredients: [],
    favorites: [],
    recentlyViewed: [],
  };
  const result = await db.collection('users').insertOne(user);
  user._id = result.insertedId;
  return user;
}

async function findUser(field, value) {
  if (!value) return null;
  const target = field === 'email' ? normalizeEmail(value) : value;
  const query = field === 'email' ? { email: target } : { token: target };
  return await db.collection('users').findOne(query);
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

async function verifyAuth(req, res, next) {
  const user = await findUser('token', req.cookies[authCookieName]);
  if (!user) {
    return res.status(401).send({ msg: 'Unauthorized' });
  }
  req.user = user;
  next();
}

function setAuthCookie(res, token) {
  res.cookie(authCookieName, token, {
    secure: true,
    httpOnly: true,
    sameSite: 'strict',
  });
}

app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path) || !req.accepts('html')) {
    return next();
  }
  res.sendFile('index.html', { root: 'public' });
});

// Initialize MongoDB connection and start server
async function start() {
  try {
    const mongoClient = new MongoClient(dbConfig.connectionString);
    await mongoClient.connect();
    console.log('Connected to MongoDB');
    
    db = mongoClient.db(dbConfig.dbName);
    
    // Create indexes for better performance
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ token: 1 });
    
    if (require.main === module) {
      const server = http.createServer(app);
      const wss = new WebSocket.Server({ server });
  
      // Store WebSocket connections
      const connections = [];

      // Handle new WebSocket connections
      wss.on('connection', (ws) => {
        connections.push(ws);
        console.log(`Client connected. Total connections: ${connections.length}`);
    
        // Send welcome message
        ws.send(JSON.stringify({ type: 'connection', message: 'Connected to server' }));

        // Handle incoming messages from clients
        ws.on('message', (data) => {
          try {
            const message = JSON.parse(data);
            console.log('Received message:', message);
        
            // Broadcast to all connected clients
            connections.forEach((client) => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'message',
                  data: message
                }));
              }
            });
          } catch (err) {
            console.error('Error parsing message:', err);
          }
        });

        // Handle client disconnect
        ws.on('close', () => {
          const index = connections.indexOf(ws);
          if (index > -1) {
            connections.splice(index, 1);
          }
          console.log(`Client disconnected. Total connections: ${connections.length}`);
        });

        // Handle WebSocket errors
        ws.on('error', (error) => {
          console.error('WebSocket error:', error);
        });
      });

      server.listen(port, () => {
        console.log(`Listening on port ${port}`);
      });
    }
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
