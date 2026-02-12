const mongoose = require("mongoose");

const uri =
  "mongodb+srv://admin:Varshini%402002@cluster0.ivfzc8m.mongodb.net/subscriptionDB?retryWrites=true&w=majority";

mongoose
  .connect(uri)
  .then(() => {
    console.log("✅ MongoDB CONNECTED SUCCESSFULLY");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ MongoDB CONNECTION FAILED");
    console.error(err.message);
    process.exit(1);
  });
