const express = require("express");
const app = express();
const shoppingListsRouter = require("./routes/shoppingLists");
const mongoose = require('mongoose');

app.use(express.json());

app.use((req, res, next) => {
  console.log(`ALL: ${req.method} ${req.originalUrl}`);
  next();
});

console.log('Router loaded:', require.resolve('./routes/shoppingLists'));
app.use("/shoppingLists", shoppingListsRouter);

app.use((req, res) => {
  console.log(`404: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

mongoose.connect('mongodb://localhost:27017/shoppinglists')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server runs on port ${PORT}`);
  console.log(`TEST MODE: ${process.env.TEST_MODE === 'true' ? 'enabled' : 'disabled'}`);
});
