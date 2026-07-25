const express = require("express");
const router = express.Router();
const {
  updateProfile,
  changePassword,
  updateTheme,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect); // all routes below require auth

router.put("/profile", updateProfile);
router.put("/password", changePassword);
router.put("/theme", updateTheme);

module.exports = router;
