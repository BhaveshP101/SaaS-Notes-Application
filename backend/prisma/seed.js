// backend/prisma/seed.js
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const tenants = [
    { name: "Acme", slug: "acme", plan: "free" },
    { name: "Globex", slug: "globex", plan: "free" }
  ];

  for (const t of tenants) {
    let tenant = await prisma.tenant.findUnique({ where: { slug: t.slug } });
    if (!tenant) {
      tenant = await prisma.tenant.create({ data: t });
      console.log("Created tenant:", tenant.slug);
    } else {
      console.log("Tenant exists:", tenant.slug);
    }

    // create admin & member for each tenant
    const adminEmail = `admin@${t.slug}.test`;
    const userEmail = `user@${t.slug}.test`;

    const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!admin) {
      await prisma.user.create({
        data: {
          email: adminEmail,
          password: await bcrypt.hash("password", 10),
          role: "admin",
          tenantId: tenant.id
        }
      });
      console.log("Created:", adminEmail);
    }

    const member = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!member) {
      await prisma.user.create({
        data: {
          email: userEmail,
          password: await bcrypt.hash("password", 10),
          role: "member",
          tenantId: tenant.id
        }
      });
      console.log("Created:", userEmail);
    }
  }
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
