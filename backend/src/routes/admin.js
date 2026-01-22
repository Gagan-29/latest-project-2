import { Router } from "express";
import User from "../models/User.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";

const router = Router();
router.use(authGuard, allowRoles("admin"));

router.get("/users", async (_req, res, next) => {
  try {
    const users = await User.find().select("-passwordHash").lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot delete admin users" });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;


