require("dotenv").config();

const express = require("express");
const session = require("express-session");
const helmet = require("helmet");

const authRoutes = require("./routes/auth");

const app = express();

app.use(helmet());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 3600000
        }
    })
);

app.use("/auth", authRoutes);

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
