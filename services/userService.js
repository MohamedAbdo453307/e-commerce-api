const User = require("../models/userModel");
const ApiError = require("../utils/apiError");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const asyncHandler = require("express-async-handler");
const {
  deleteOne,
  updateOne,
  createOne,
  getOne,
  getAll,
} = require("./handlersFactory");
const { StatusCodes } = require("http-status-codes");
// @desc Create Brand
// @route Post api/v1/brand
// @access Private
exports.createUser = createOne(User);
// @desc Get list of Users
// @route Get api/v1/User
// @access Public
exports.getAllUsers = getAll(User);
// @desc Get specific User by id
// @route Get api/v1/User/:id
// @access Public
exports.getSpecificUser = getOne(User);
// @desc Update specific User by id
// @route Put api/v1/User/:id
// @access Private
exports.updateSpecificUser = updateOne(User);
// @desc delete specific User by id
// @route delete api/v1/User/:id
// @access Private
exports.deleteSpecificUser = deleteOne(User);

// @desc change Password for specific User
// @route put api/v1/changePassword/:id
// @access Private
exports.changePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(
      new ApiError(
        `No user for this id : ${req.params.id}`,
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  const password = req.body.currentPassword;
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return next(new ApiError(" Inpcorrect Password ", StatusCodes.BAD_REQUEST));
  }
  user.password = req.body.newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();
  res.status(StatusCodes.OK).json({
    message: "Password changed successfully",
  });
});

// @desc Get Logged User data
// @route get api/v1/users/getMe
// @access Private/protect
exports.getLoggedUserData = asyncHandler(async (req, res, next) => {
  req.params.id = req.user._id;
  next();
});
// @desc update Logged User data
// @route post api/v1/users/updateMyPassword
// @access Private/protect
exports.updatedLoggedUserPassword = asyncHandler(async (req, res, next) => {
  const password = req.body.password;
  const newPassword = req.body.newPassword;
  const user = await User.findOne({ _id: req.user.id }).select("+password");
  if (!user) {
    return next(new ApiError(`No user for this id`, StatusCodes.BAD_REQUEST));
  }
  if (!(await bcrypt.compare(password, user.password))) {
    return next(new ApiError(" Incorrect Password ", StatusCodes.BAD_REQUEST));
  }
  user.password = newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();
  res.status(StatusCodes.OK).json({
    message: "Password changed successfully",
  });
});
exports.deactivateLoggedUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(
      new ApiError("No user found for this id", StatusCodes.NOT_FOUND),
    );
  }
  user.isActive = false;
  user.passwordChangedAt = Date.now();
  await user.save();
  res.status(StatusCodes.OK).json({
    status: "success",
    message: "Account deactivated successfully",
  });
});
