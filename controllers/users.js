const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { JWT_SECRET } = require("../utils/config");
const BadRequestError = require("../errors/BadRequestError");

const UnauthorizedError = require("../errors/UnauthorizedError");
const ConflictError = require("../errors/ConflictError");

module.exports.logIn = (req, res, next) => {
  const { email, password } = req.body;

  return User.findOne({ email })
    .select("+password")
    .then((user) => {
      if (!user) {
        next(new UnauthorizedError("Incorrect Email or Password"));
      }
      return bcrypt.compare(password, user.password).then((matched) => {
        if (!matched) {
          return next(new UnauthorizedError("Incorrect Email or Password"));
        }
        const token = jwt.sign({ _id: user._id }, JWT_SECRET, {
          expiresIn: "7d",
        });
        return res.status(200).json({
          message: "Login successful",
          token,
        });
      });
    })
    .catch((err) => {
      next(err);
    });
};

module.exports.createUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const newUser = await User.create({
      email,
      password: await bcrypt.hash(password, 10),
    });
    const userObject = newUser.toJSON();
    delete userObject.password;

    return res.status(201).send(userObject);
  } catch (err) {
    if (err.name === "ValidationError") {
      return next(new BadRequestError("invalid data"));
    }
    if (err.code === 11000) {
      return next(new ConflictError("email already exists"));
    }
    return next(err);
  }
};

module.exports.getCurrentUser = (req, res, next) => {
  User.findById(req.user._id)
    .orFail(() => {
      next(new NotFoundError("User not found"));
    })
    .then((userData) => res.send(userData))
    .catch(next);
};
