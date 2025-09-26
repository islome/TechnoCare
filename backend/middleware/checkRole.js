// middlewares/checkRole.js
exports.checkRole = (roles) => {
  return (req, res, next) => {
    try {
      const user = req.user; // authentication middleware orqali token'dan kelgan
      if (!user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      if (!roles.includes(user.role)) {
        return res.status(403).json({ error: "You're not Admin" });
      }

      next();
    } catch (err) {
      console.error("checkRole error:", err.message);
      res.status(500).json({ error: "Server error in role check" });
    }
  };
};