const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/apiError");
const asyncHandler = require("express-async-handler");

exports.allowedto = (...roles) => {
  return asyncHandler(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          "You are not allowed to access this route",
          StatusCodes.FORBIDDEN,
        ),
      );
    }
    next();
  });
};
