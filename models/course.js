"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Course extends Model {
    // each course belongs to one user, linked by userId
    static associate(models) {
      Course.belongsTo(models.User, {
        foreignKey: {
          fieldName: "userId",
          allowNull: false,
        },
      });
    }
  }
  Course.init(
    {
      title: {
        type: DataTypes.STRING,
        // required: a missing title gives a 400 with a polite message
        allowNull: false,
        validate: {
          // notNull catches a missing field, notEmpty catches ""
          notNull: { msg: "A title is required" },
          notEmpty: { msg: "Please provide a title" },
        },
      },
      description: {
        type: DataTypes.TEXT,
        // required, same as title
        allowNull: false,
        validate: {
          notNull: { msg: "A description is required" },
          notEmpty: { msg: "Please provide a description" },
        },
      },
      // optional, the project doesn't require these so there is no validation
      estimatedTime: DataTypes.STRING,
      materialsNeeded: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Course",
    }
  );
  return Course;
};
