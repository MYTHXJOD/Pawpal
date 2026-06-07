import Razorpay from "razorpay";
import dotenv from "dotenv";

dotenv.config();
import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(".")); 

mongoose
  .connect("mongodb+srv://myth:myth18@cluster0.ifmdjxc.mongodb.net/pawpal")
  .then(() => console.log("MongoDB Connected ✔"))
  .catch(err => console.log(err));

  const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const UserSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String
});

const User = mongoose.model("User", UserSchema);


app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.json({ success: false, message: "All fields required!" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.json({ success: false, message: "User already exists!" });
  }

  await User.create({ username, email, password });

  res.json({ success: true, message: "Signup successful!" });
});


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.json({ success: false, message: "User not found!" });
  }

  if (user.password !== password) {
    return res.json({ success: false, message: "Wrong password!" });
  }

 
  res.json({
    success: true,
    message: "Login successful!",
    username: user.username
  });
});


app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.json({ success: false, message: "Email not registered!" });
  }

  res.json({
    success: true,
    message: `Your password is: ${user.password}`
  });
});


app.post("/create-order", async (req, res) => {

  try {

    const options = {
      amount: req.body.amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now()
    };

    const order = await razorpay.orders.create(options);

    res.json(order);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Order creation failed"
    });

  }

});

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/care.html");
});



app.listen(5000, () =>
  console.log("Server running → http://localhost:5000")
);
