const Product = require("../models/productModel");
const asyncHandler = require("express-async-handler");
const slugify = require("slugify");
const { StatusCodes } = require("http-status-codes");
const { isValidObjectId, default: mongoose } = require("mongoose");
const ApiError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");
const { deleteOne, updateOne, getOne, getAll } = require("./handlersFactory");
// @desc Create product
// @route Post api/v1/product
// @access Private
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({
    ...req.body,
    slug: slugify(req.body.title),
  });
  res.status(StatusCodes.CREATED).json({ data: product });
});
// @desc Get list of products
// @route Get api/v1/product
// @access Public
exports.getAllProducts = getAll(Product);
// @desc Get specific product by id
// @route Get api/v1/product/:id
// @access Public
exports.getSpecificProduct = getOne(Product,[{path:"category",select:"name -_id"},{path:"subCategory",select:"name -_id"}]);
// @desc Update specific product by id
// @route Put api/v1/product/:id
// @access Private
exports.updateSpecificProduct = updateOne(Product);
// @desc delete specific product by id
// @route delete api/v1/product/:id
// @access Private
exports.deleteSpecificProduct = deleteOne(Product);
