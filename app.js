"use strict";

//import the packages and route file
const express = require("express");
const morgan = require("morgan");
const usersRoutes = require("./routes/users");
const coursesRoutes = require("./routes/courses");

// turns on error logging when the env variable is true
const enableGlobalErrorLogging =
  process.env.ENABLE_GLOBAL_ERROR_LOGGING === "true";

// the Express app
const app = express();

app.use(express.json()); // lets routes read JSON sent in the request body

// same database connection the models use
const { sequelize } = require("./models");

// check the database connection when the app starts
(async () => {
  try {
    await sequelize.authenticate();
    console.log("Connection to the database successful!");
  } catch (error) {
    console.error("Error connecting to the database: ", error);
  }
})();

// log each request in the terminal
app.use(morgan("dev"));

// welcome message at the root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the REST API project!",
  });
});
// put the user and course routes under /api
app.use("/api", usersRoutes);
app.use("/api", coursesRoutes);

// anything that didn't match a route gets a 404
app.use((req, res) => {
  res.status(404).json({
    message: "Route Not Found",
  });
});

// catches errors passed along with next(error)
app.use((err, req, res, next) => {
  if (enableGlobalErrorLogging) {
    console.error(`Global error handler: ${JSON.stringify(err.stack)}`);
  }

  res.status(err.status || 500).json({
    message: err.message,
    error: {},
  });
});

// use port 5000 unless PORT is set
app.set("port", process.env.PORT || 5000);

// start the server
const server = app.listen(app.get("port"), () => {
  console.log(`Express server is listening on port ${server.address().port}`);
});
