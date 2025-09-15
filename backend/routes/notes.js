import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();
const prisma = new PrismaClient();

// Create a note
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const tenantId = req.user.tenantId;

    // enforce free plan limit (3 notes)
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { notes: true },
    });

    if (tenant.plan === "free" && tenant.notes.length >= 3) {
      return res
        .status(403)
        .json({ error: "Free plan limit reached. Upgrade to Pro." });
    }

    const note = await prisma.note.create({
      data: { title, content, tenantId },
    });

    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all notes
router.get("/", authenticateToken, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const notes = await prisma.note.findMany({
      where: { tenantId },
    });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a note
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const tenantId = req.user.tenantId;

    const updated = await prisma.note.updateMany({
      where: { id: parseInt(id), tenantId },
      data: { title, content },
    });

    if (updated.count === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json({ message: "Note updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a note
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const tenantId = req.user.tenantId;

    const deleted = await prisma.note.deleteMany({
      where: { id: parseInt(id), tenantId },
    });

    if (deleted.count === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json({ message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
