const mongoose = require('mongoose');
require('dotenv').config();
async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected");
    const User = require('./models/User');
    const u = await User.findOne({});
    console.log("Found:", u);
  } catch(e) {
    console.error("Error:", e);
  } finally {
    mongoose.disconnect();
  }
}
test();
