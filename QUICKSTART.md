# Startup DB - Quick Reference Guide

## Prerequisites
- Node.js and npm installed
- MongoDB Atlas account with cluster created
- GitHub account with access to bethpilipala/startup repository

## Local Development Setup

### 1. Configure MongoDB Connection
```bash
# Copy the example configuration
cp service/dbConfig.example.json service/dbConfig.json

# Edit dbConfig.json with your MongoDB connection string
# The file should look like:
{
  "connectionString": "mongodb+srv://username:password@cluster.mongodb.net/startup-db?retryWrites=true&w=majority",
  "dbName": "startup-db"
}

# Note: dbConfig.json is git-ignored and will not be committed
```

### 2. Install Dependencies
```bash
# Install backend dependencies
cd service
npm install

# Install frontend dependencies (from project root)
npm install
```

### 3. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd service
node index.js 4000
# Expected output:
# Connected to MongoDB
# Listening on port 4000
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# Expected output:
# VITE v8.3.1  ready in ...
# ➜  Local:   http://localhost:5173/
```

### 4. Access the Application
- Open browser to `http://localhost:5173`
- You should see the Partial Pantry home page with GitHub link
- Home page has a "Source Code" section with link to GitHub repository

## Testing the Database

### Test Registration and Login
1. Click "Login" in navigation
2. Enter test credentials (email and password)
3. Click "Create Account" to register new user
4. Verify user is created in MongoDB (data persists)
5. Log out and log back in to verify credentials work

### Test Data Persistence
1. Register a user
2. Add ingredients to your pantry
3. Save recipes as favorites
4. Navigate to other pages and return to pantry
5. Data should still be there (localStorage + backend MongoDB)
6. Stop the backend service and restart it
7. Log back in - all data should still exist in MongoDB

### Test Protected Endpoints
In browser DevTools (F12), you can test API calls:
```javascript
// Get current user (protected)
fetch('/api/user/me').then(r => r.json()).then(console.log)

// Get ingredients (protected)
fetch('/api/ingredients').then(r => r.json()).then(console.log)

// Get favorites (protected)
fetch('/api/favorites').then(r => r.json()).then(console.log)

// Get recently viewed (protected)
fetch('/api/recent').then(r => r.json()).then(console.log)
```

## Important Files

- **`service/index.js`** - Backend server with MongoDB integration
- **`service/dbConfig.json`** - MongoDB connection configuration (git-ignored)
- **`service/dbConfig.example.json`** - Configuration template (safe to commit)
- **`README.md`** - Comprehensive documentation
- **`notes.md`** - Learning notes and MongoDB details
- **`STARTUP_DB_COMPLETION_SUMMARY.md`** - Detailed deliverable summary

## Git Commits

View commits related to database integration:
```bash
git log --oneline | grep -E "MongoDB|GitHub|dbConfig"
```

Key commits:
1. `734d4ac` - Add MongoDB database integration
2. `bce1b2f` - Add GitHub repository link to home page
3. `09c2b1f` - Document MongoDB database implementation in README.md
4. `696f87f` - Add dbConfig.json to .gitignore
5. `7f4500c` - Add dbConfig.example.json template
6. `d3196d4` - Document MongoDB implementation in notes.md
7. `b225286` - Add comprehensive completion summary

## Security Notes

⚠️ **Never commit `dbConfig.json`** - It contains your MongoDB credentials!

✅ **Always use `.gitignore`** - `service/dbConfig.json` is already in .gitignore

✅ **Use `dbConfig.example.json`** - Template for other developers to know the structure

✅ **For production:**
- Create separate MongoDB cluster
- Use separate `dbConfig.json` with production credentials
- Never check production credentials into version control

## Troubleshooting

### "Connected to MongoDB" message not appearing
- Check MongoDB Atlas network access settings
- Verify connection string in `dbConfig.json` is correct
- Ensure MongoDB cluster is running

### "Cannot GET /api/health"
- Make sure backend is running on port 4000
- Check that Express server started successfully
- Verify no port conflicts

### "Unauthorized" on API calls
- Ensure you're logged in (should have auth cookie)
- Try logging out and logging back in
- Check browser DevTools > Application > Cookies

### Data disappears after restart
- If using in-memory test, that's expected
- For MongoDB, verify credentials in `dbConfig.json`
- Check MongoDB Atlas cluster status online

## Next Steps

1. Deploy to production server
   ```bash
   ./deployService.sh -k ~/keys/production.pem -h yourdomain.click -s startup
   ```

2. Add WebSocket support for real-time updates

3. Implement recipe creation and sharing

4. Add multi-device synchronization

## Useful Commands

```bash
# Check if services are running
ps aux | grep node

# View backend logs in real-time
tail -f /path/to/startup/logs

# Test health endpoint
curl http://localhost:4000/api/health

# View MongoDB documents (if mongosh is installed)
mongosh "your-connection-string" --db startup-db
```

## Support Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Project README](README.md)
- [Detailed Notes](notes.md)
- [Completion Summary](STARTUP_DB_COMPLETION_SUMMARY.md)
