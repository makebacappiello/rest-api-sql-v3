"use strict";
const { Model } = require("sequelize");
const bcrypt = require("bcryptjs");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    // a user can have many courses, linked by their userId
    static associate(models) {
      User.hasMany(models.Course, {
        foreignKey: {
          fieldName: "userId",
          allowNull: false,
        },
      });
    }
  }
  User.init(
    {
      firstName: {
        type: DataTypes.STRING,
        // null is rejected, so a missing firstName gives a clear error
        allowNull: false,
        validate: {
          // these messages go back to the client in the 400 response
          notNull: { msg: "A first name is required" },
          notEmpty: { msg: "Please provide a first name" },
        },
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: "A last name is required" },
          notEmpty: { msg: "Please provide a last name" },
        },
      },
      emailAddress: {
        type: DataTypes.STRING,
        allowNull: false,
        // no two users can share an email
        unique: { msg: "The email address you entered already exists" },
        validate: {
          notNull: { msg: "An email address is required" },
          notEmpty: { msg: "Please provide an email address" },
          // must look like a real email
          isEmail: { msg: "Please provide a valid email address" },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: "A password is required" },
          notEmpty: { msg: "Please provide a password" },
        },
        // hashes the password when it's set, so plain text is never saved
        set(val) {
          if (val) {
            this.setDataValue("password", bcrypt.hashSync(val, 10));
          }
        },
      },
    },
    {
      sequelize,
      modelName: "User",
    }
  );
  return User;
};
