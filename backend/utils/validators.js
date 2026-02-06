const { body, param, query } = require("express-validator");

/**
 * Common validation rules for user authentication
 */
const userValidators = {
  // Email validation
  email: body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  // Password validation (min 6 chars, at least one uppercase, one lowercase, one number)
  password: body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("Password must contain uppercase, lowercase, and numbers"),

  // Name validation
  name: body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),

  // Phone validation (optional, basic format)
  phone: body("phone")
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage("Please provide a valid phone number"),
};

/**
 * Common validation rules for products
 */
const productValidators = {
  // Product name
  name: body("name")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Product name must be between 3 and 100 characters"),

  // Price
  price: body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),

  // Description
  description: body("description")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters"),

  // Stock quantity
  stock: body("stock")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),

  // Product ID validation
  productId: param("id")
    .isMongoId()
    .withMessage("Invalid product ID"),
};

/**
 * Common validation rules for orders
 */
const orderValidators = {
  // Order ID validation
  orderId: param("id")
    .isMongoId()
    .withMessage("Invalid order ID"),

  // Address validation
  address: body("address")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Address must be at least 5 characters"),

  // City validation
  city: body("city")
    .trim()
    .isLength({ min: 2 })
    .withMessage("City name is required"),

  // Postal code validation
  postalCode: body("postalCode")
    .matches(/^[\w\s\-]{3,}$/)
    .withMessage("Please provide a valid postal code"),

  // Country validation
  country: body("country")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Country is required"),
};

/**
 * Common validation rules for shop
 */
const shopValidators = {
  // Shop name
  name: body("name")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Shop name must be between 3 and 100 characters"),

  // Shop description
  description: body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  // Shop ID validation
  shopId: param("id")
    .isMongoId()
    .withMessage("Invalid shop ID"),
};

/**
 * Common validation rules for pagination
 */
const paginationValidators = {
  page: query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  limit: query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  search: query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search term cannot exceed 100 characters"),
};

module.exports = {
  userValidators,
  productValidators,
  orderValidators,
  shopValidators,
  paginationValidators,
};
