// This MUST run before requiring app.js or db.js, since they both
// read values from process.env (like process.env.DATABASE)
require('dotenv').config();

const connectDB = require('./config/db');
const app = require('./app');

connectDB(); // connect to MongoDB

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
