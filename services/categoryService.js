const Category = require("../models/categoryModel");
const asyncHandler = require("express-async-handler");
const slugify = require("slugify");
const ApiFeatures = require("../utils/apiFeatures");
const { StatusCodes } = require("http-status-codes");
const { isValidObjectId, default: mongoose } = require("mongoose");
const ApiError = require("../utils/apiError");
const {
  deleteOne,
  updateOne,
  createOne,
  getOne,
  getAll,
} = require("./handlersFactory");

// @desc Create category
// @route Post api/v1/category
// @access Private
exports.createCategory = createOne(Category);
// @desc Get list of categories
// @route Get api/v1/category
// @access Public
exports.getAllCategories = getAll(Category);
// @desc Get specific category by id
// @route Get api/v1/category/:id
// @access Public
exports.getSpecificCategory = getOne(Category);
// @desc Update specific category by id
// @route Put api/v1/category/:id
// @access Private
exports.updateSpecificCategory = updateOne(Category);
// @desc delete specific category by id
// @route delete api/v1/category/:id
// @access Private
exports.deleteSpecificCategory = deleteOne(Category);
