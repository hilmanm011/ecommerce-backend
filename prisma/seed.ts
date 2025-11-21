import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "superadmin@system.local";
  const defaultPassword = "123456";

  // hash pakai bcryptjs
  const hashed = await bcrypt.hash(defaultPassword, 10);

  const existing = await prisma.user.findFirst({
    where: { role: "SUPERADMIN" },
  });

  if (!existing) {
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        role: "SUPERADMIN",
        status: "ACTIVE",
        profile: {
          create: {
            firstName: "Super",
            lastName: "Admin",
          },
        },
      },
    });

    await prisma.owner.create({
      data: {
        userId: user.id,
        subscriptionPlan: null,
        companyName: "System",
        npwp: "",
      },
    });
    console.log("✅ SUPERADMIN created with email:", email);
  } else {
    console.log("ℹ️ SUPERADMIN already exists");
  }

  const subscriptions = [
    {
      name: "Free",
      price: 0,
      maxWarehouses: 1,
      maxStaffs: 1,
      maxProducts: 10,
      duration: "MONTHLY",
    },
    {
      name: "Premium Starter",
      price: 199000,
      maxWarehouses: 5,
      maxStaffs: 10,
      maxProducts: 100,
      duration: "MONTHLY",
    },
    {
      name: "Premium Starter",
      price: 1990000,
      maxWarehouses: 5,
      maxStaffs: 10,
      maxProducts: 100,
      duration: "YEARLY",
    },
    {
      name: "Premium Pro",
      price: 499000,
      maxWarehouses: 20,
      maxStaffs: 50,
      maxProducts: 500,
      duration: "MONTHLY",
    },
    {
      name: "Premium Pro",
      price: 4990000,
      maxWarehouses: 20,
      maxStaffs: 50,
      maxProducts: 500,
      duration: "YEARLY",
    },
  ];

  for (const sub of subscriptions) {
    const exists = await prisma.subscription.findFirst({
      where: { name: sub.name, duration: sub.duration },
    });
    if (!exists) await prisma.subscription.create({ data: sub });
  }

  console.log("✅ Subscriptions seeded");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
