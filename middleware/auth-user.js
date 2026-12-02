"use strict";

// Load basic-auth package
const auth = require("basic-auth");

// Load bcryptjs
const bcrypt = require("bcryptjs");

// Load the User model
const { User } = require("../models");

// Middleware that authenticates the user
exports.authenticateUser = async (req, res, next) => {
  // Get the email and password sent in the request (undefined if none)  const credentials = auth(req);
  let authenticated = false;

  // Parse the user's credentials from the Authorization header.
  const credentials = auth(req);

  if (credentials) {
    // Look up the user by email
    const user = await User.findOne({
      where: { emailAddress: credentials.name },
    });

    // Compare the typed password with the one that exists and has been hashed
    if (user && bcrypt.compareSync(credentials.pass, user.password)) {
      // Save the user on the request so routes can use it
      req.currentUser = user;
      authenticated = true;
    }
  }

  if (authenticated) {
    // If credentials are good, continue to the route
    next();
  } else {
    // Otherwise stop here and send a 401 response
    res.status(401).json({ message: "Access Denied" });
  }
};
