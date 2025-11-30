const express = require("express");
const app = express();
const shoppingListsRouter = require("./routes/shoppingLists");
const mongoose = require('mongoose');

app.use(express.json());
app.use("/shoppingLists", shoppingListsRouter);
console.log("Router loaded:", require.resolve("./routes/shoppingLists"));


mongoose.connect('mongodb://localhost:27017/shoppinglists', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB error:', err));

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server runs on port ${PORT}`);
    console.log(`TEST MODE: ${process.env.TEST_MODE === 'true' ? 'enabled' : 'disabled'}`);
});
