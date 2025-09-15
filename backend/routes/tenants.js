// backend/routes/tenants.js
import express from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { authenticateToken } from "../middleware/authMiddleware.js";

const prisma = new PrismaClient();
const router = express.Router();

// Create/list tenants (already present)
router.post("/", async (req, res) => {
  const { name, slug, plan } = req.body;
  try {
    const tenant = await prisma.tenant.create({ data: { name, slug, plan: plan || "free" } });
    res.json(tenant);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get("/", async (req, res) => {
  const tenants = await prisma.tenant.findMany();
  res.json(tenants);
});

// Admin-only: upgrade tenant (POST /tenants/:slug/upgrade)
router.post("/:slug/upgrade", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Admin only" });

    const slug = req.params.slug;
    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    await prisma.tenant.update({ where: { id: tenant.id }, data: { plan: "pro" } });
    res.json({ message: "Upgraded to pro" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Admin-only: invite/create user for a tenant (POST /tenants/:slug/users)
router.post("/:slug/users", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Admin only" });
    const { email, password = "password", role = "member" } = req.body;
    const slug = req.params.slug;
    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, role, tenantId: tenant.id }
    });
    res.json({ message: "User created", user: { id: user.id, email: user.email, role: user.role }});
  } catch (err) { res.status(400).json({ error: err.message }); }
});

export default router;
