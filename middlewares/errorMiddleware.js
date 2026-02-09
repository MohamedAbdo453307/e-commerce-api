const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/apiError");
const Global_Error = (err, req, res, next) => {
  if (process.env.NODE_ENV == "development") {
    sendErrorForDev(err, res);
  } else {
    sendErrorForProd(err, res);
  }
};
const sendErrorForDev = (err, res) => {
  return res.status(err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR).json({
    status: err.status,
    error: err,
    msg: err.message,
    stack: err.stack,
  });
};
const sendErrorForProd = (err, res) => {
  if (err.isOperational) {
    return res
      .status(err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json({
        status: err.status,
        msg: err.message,
      });
  } else {
    console.error("ERROR 💥", err);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      status: "error",
      message: "Something went wrong!",
    });
  }
};
const NOT_FOUND = (req, res, next) => {
  return next(
    new ApiError(
      `can't find this route : ${req.originalUrl}`,
      StatusCodes.NOT_FOUND,
    ),
  );
};

module.exports = { Global_Error, NOT_FOUND };
