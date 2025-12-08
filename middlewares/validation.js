const { Joi, celebrate } = require("celebrate");
const { SIGN_UP_KEY } = require("../utils/config");

module.exports.validatorCreateUser = celebrate({
  body: Joi.object().keys({
    key: Joi.string()
      .required()
      .min(2)
      .max(30)
      .valid(SIGN_UP_KEY)
      .messages({ "any.only": '"key" must be a valid signup key' }),
    email: Joi.string().required().email(),
    password: Joi.string().required(),
  }),
});

module.exports.validatorLogIn = celebrate({
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    password: Joi.string().required(),
  }),
});
