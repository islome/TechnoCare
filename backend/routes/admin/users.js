const express = require('express');
const authentication = require('../../middleware/authentication');
const { getAllUsers, getUserById, deleteUserById } = require('../../controllers/admin/users');
const { checkRole } = require('../../middleware/checkRole');
const router = express.Router();

router.get("/users", authentication, checkRole(["admin"]), getAllUsers);
router.get("/user/:userId", authentication, getUserById);
router.delete("/user/:userId", authentication, deleteUserById);

module.exports = router;
