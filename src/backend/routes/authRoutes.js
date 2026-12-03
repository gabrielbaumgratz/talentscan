const express = require("express");
const router = express.Router();
const { requireAuth, onlyOwner } = require("../middleware/auth");

const {
  register,
  login,
  getProfile,
  updateProfile,
  updatePassword
} = require("../controllers/authController");

// register e login sao publicos; as rotas de perfil exigem token e so liberam o proprio usuario
router.post("/register", register);
router.post("/login", login);
router.get("/profile/:id", requireAuth, onlyOwner("id"), getProfile);
router.put("/profile/:id", requireAuth, onlyOwner("id"), updateProfile);
router.put("/password/:id", requireAuth, onlyOwner("id"), updatePassword);

module.exports = router;