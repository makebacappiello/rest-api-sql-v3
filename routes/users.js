"use strict";

const express = require("express");

// Create a router, a mini-app that holds only the user routes
const router = express.Router();
const { User } = require("../models");
const { authenticateUser } = require("../middleware/auth-user");

// Reads the currently authenticated user
router.get("/users", authenticateUser, async (req, res) => {
  // the user the middleware saved on req
  const user = req.currentUser;

  // sends 200 status (password left out)
  res.status(200).json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    emailAddress: user.emailAddress,
  });
});

// Create a new user
router.post("/users", async (req, res, next) => {
  try {
    // Create the user (the model runs validation and hashes the password)
    await User.create(req.body);

    // send a 201 status, change location header to "/", and send no body
    res.status(201).location("/").end();
  } catch (error) {
    // validation errors and duplicate emails send back a 400
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      // otherwise use the global error handler
      next(error);
    }
  }
});
module.exports = router;
