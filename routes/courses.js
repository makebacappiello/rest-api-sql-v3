"use strict";

// load Express, the models and the auth middleware
const express = require("express");
const router = express.Router();
const { Course, User } = require("../models");
const { authenticateUser } = require("../middleware/auth-user");

// Lists all courses with the user who owns each one
router.get("/courses", async (req, res, next) => {
  try {
    const courses = await Course.findAll({
      // remove timestamps
      attributes: { exclude: ["createdAt", "updatedAt"] },

      // include each course's user, but only the safe fields (no password)
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "lastName", "emailAddress"],
        },
      ],
    });

    // send 200 status and the list of courses as JSON
    res.status(200).json(courses);
  } catch (error) {
    //all other errors go to the global handler
    next(error);
  }
});

// Get one course with the user who owns it
router.get("/courses/:id", async (req, res, next) => {
  try {
    // Look up the course using the id in the URL
    const course = await Course.findByPk(req.params.id, {
      attributes: { exclude: ["createdAt", "updatedAt"] },
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "lastName", "emailAddress"],
        },
      ],
    });

    if (course) {
      // Course found then send 200 status and the course as JSON
      res.status(200).json(course);
    } else {
      // otherwise send a 404 error
      res.status(404).json({ message: "Course not found" });
    }
  } catch (error) {
    next(error);
  }
});

// create a new course for the authenticated user
router.post("/courses", authenticateUser, async (req, res, next) => {
  try {
    // userId comes from the logged-in user, not the request body, so nobody can create a course for someone else
    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      estimatedTime: req.body.estimatedTime,
      materialsNeeded: req.body.materialsNeeded,
      userId: req.currentUser.id,
    });

    // send 201, set Location to the new course, no body
    res.status(201).location(`/api/courses/${course.id}`).end();
  } catch (error) {
    // validation errors send a 400 with the messages
    if (error.name === "SequelizeValidationError") {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      next(error);
    }
  }
});

// edit a course owned by the authenticated user
router.put("/courses/:id", authenticateUser, async (req, res, next) => {
  try {
    // Find course by the id placed in the URL
    const course = await Course.findByPk(req.params.id);

    // 404 if the course doesn't exist
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // 403 if the logged-in user doesn't own this course
    if (course.userId !== req.currentUser.id) {
      return res
        .status(403)
        .json({ message: "You can only update your own courses" });
    }

    // only these fields, so a client can't change userId or id
    await course.update({
      title: req.body.title,
      description: req.body.description,
      estimatedTime: req.body.estimatedTime,
      materialsNeeded: req.body.materialsNeeded,
    });

    // success: 204, nothing to send back
    res.status(204).end();
  } catch (error) {
    // validation problems will send a 400 error with polite messages
    if (error.name === "SequelizeValidationError") {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      next(error);
    }
  }
});

// delete a course owned by the authenticated user
router.delete("/courses/:id", authenticateUser, async (req, res, next) => {
  try {
    // look up the course using the id from the URL
    const course = await Course.findByPk(req.params.id);

    // if the typed in URL id does not exist send a 404 error response
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // 403 if the logged-in user doesn't own this course
    if (course.userId !== req.currentUser.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own courses" });
    }

    // Remove the course from the database
    await course.destroy();

    // Send 204 status with no body
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
