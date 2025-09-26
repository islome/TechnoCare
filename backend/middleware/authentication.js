const jwt = require("jsonwebtoken");
require("dotenv").config();
const authentication = async (req, res, next) => {
  try {
    // SECRET_KEY mavjudligini tekshirish
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT SECRET_KEY aniqlanmagan");
    }

    // Authorization header ni olish (katta-kichik harflarni inobatga olmaymiz)
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader) {
      return res
        .status(401)
        .json({ message: "Authorization sarlavhasi topilmadi" });
    }

    // Tokenni ajratish
    const token =
      authHeader && authHeader.startsWith("Bearer")
        ? authHeader.replace("Bearer ", "").trim()
        : null;
    if (!token) {
      return res
        .status(401)
        .json({
          message: "Token formati noto‘g‘ri yoki token olishda xatolik",
        });
    }

    // Tokenni tasdiqlash
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({
          message: "Token muddati tugagan, iltimos qayta tizimga kiring",
        });
    }
    if (error.name === "JsonWebTokenError") {
      return res
        .status(401)
        .json({ message: "Token formati noto‘g‘ri yoki imzo mos emas" });
    }
    console.error("Autentifikatsiya xatosi:", error);
    return res.status(500).json({ message: "Server xatosi" });
  }
};

module.exports = authentication;
