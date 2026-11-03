const adminService = require("../services/adminService");
const jwt = require("jsonwebtoken");
exports.createAdmin = async (req, res) => {
    try {
        const admin = await adminService.createAdmin(req.body);
        res.status(201).json(admin);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
  console.log("🔥 ADMIN LOGIN CONTROLLER HIT");

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: "username and password are required",
    });
  }

  try {
    const admin = await adminService.login(username, password);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // create JWT
    const token = jwt.sign(
      { id: admin.id, username: admin.username},
      process.env.JWT_SECRET,
      { expiresIn: "1hr" }
    );
    console.log(token);
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
    path: "/"
});
    delete admin.password;

    res.json({
      success: true,
      admin,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
exports.logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};
exports.getMe = (req, res) => {
    return res.status(200).json({
        authenticated: true,
        user: req.user
    });
};
