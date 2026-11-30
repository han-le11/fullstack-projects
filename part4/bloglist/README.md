# Blog list backend

Made for exercises in part 4.

## Structure

```
index.js              starts the server
app.js                creates the Express app, connects to MongoDB, wires middleware and routes
controllers/blogs.js  route handlers for /api/blogs
models/blog.js        Mongoose schema and model
utils/config.js       reads PORT and MONGODB_URI from the environment
utils/logger.js       info/error logging
utils/middleware.js   request logger, unknown endpoint, error handler
requests/             REST Client requests for manual testing
```

## Running

Create a `.env` file in this folder:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/bloglist?retryWrites=true&w=majority
PORT=3003
```

Then:

```
npm install
npm run dev
```
