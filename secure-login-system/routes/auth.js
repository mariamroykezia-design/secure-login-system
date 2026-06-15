const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { body, validationResult } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* REGISTER */
router.post(
  "/register",
  [
    body("username")
      .trim()
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters"),

    body("email")
      .isEmail()
      .withMessage("Invalid email"),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
  ],

  async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    try {

      const { username, email, password } = req.body;

      const [existingUser] = await db.execute(
        "SELECT * FROM users WHERE email = ?",
        [email]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({
          message: "Email already exists"
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      await db.execute(
        "INSERT INTO users(username,email,password_hash) VALUES (?,?,?)",
        [username, email, hashedPassword]
      );

      res.status(201).json({
        message: "User registered successfully"
      });

    } catch (error) {

      console.error("REGISTRATION ERROR:", error);

      res.status(500).json({
        message: "Server error"
      });
    }
  }
);

/* LOGIN */
router.post("/login", async (req, res) => {

  const { email, password } = req.body;

  try {

    const [users] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const user = users[0];

    const validPassword = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    req.session.userId = user.id;

    res.json({
      message: "Login successful"
    });

  } catch (error) {

    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Server error"
    });
  }
});

/* DASHBOARD */
router.get(
  "/dashboard",
  authMiddleware,
  (req, res) => {

    res.json({
      message: "Welcome to Dashboard"
    });

  }
);

/* LOGOUT */
router.post("/logout", (req, res) => {

  req.session.destroy(() => {

    res.clearCookie("connect.sid");

    res.json({
      message: "Logged out successfully"
    });

  });

});

module.exports = router;
