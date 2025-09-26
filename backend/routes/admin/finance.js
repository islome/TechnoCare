const express = require("express");
const authentication = require("../../middleware/authentication");
const { getFinancialSummary } = require("../../controllers/admin/finance");
const router = express.Router();

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Forbidden" });
  next();
};

router.get("/finance", authentication, isAdmin, getFinancialSummary);

module.exports = router;