const adminService = require("../services/adminService");
const orderService = require("../services/orderService");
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


// ORDER MANAGEMENT
exports.getOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();
        return res.status(200).json({ orders });
    } catch (err) {
        console.error("Admin get orders error:", err);
        return res.status(500).json({ message: "Unable to retrieve orders." });
    }
};

exports.getOrderDetails = async (req, res) => {
    const orderId = Number(req.params.id);
    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ message: "Invalid order ID." });
    }

    try {
        const order = await orderService.getAdminOrder(orderId);
        if (!order) return res.status(404).json({ message: "Order not found." });
        return res.status(200).json({ order });
    } catch (err) {
        console.error("Admin get order details error:", err);
        return res.status(500).json({ message: "Unable to retrieve order details." });
    }
};

exports.updateOrderStatus = async (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ message: "Invalid order ID." });
    }

    try {
        const order = await orderService.updateOrderStatus(orderId, status);
        return res.status(200).json({
            message: "Order status updated successfully.",
            order
        });
    } catch (err) {
        if (err.message === "INVALID_ORDER_STATUS") {
            return res.status(400).json({ message: "Invalid order status." });
        }
        if (err.message === "ORDER_NOT_FOUND") {
            return res.status(404).json({ message: "Order not found." });
        }
        console.error("Admin update order status error:", err);
        return res.status(500).json({ message: "Unable to update order status." });
    }
};
