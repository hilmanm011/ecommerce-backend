import moment from "moment";
import { prisma } from "../lib/prisma";

export const handleUpgrade = async (
  userId: number,
  subscriptionId: number,
  paymentReference: string,
  startedAt?: string, // format "YYYY-MM-DD"
  expiredAt?: string | null // format "YYYY-MM-DD" | null
) => {
  // Cari user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { owner: true },
  });
  if (!user) throw new Error("User not found");

  // Cari subscription
  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
  });
  if (!subscription) throw new Error("Subscription not found");

  // ✅ parse startedAt (default: today)
  const start =
    startedAt && moment(startedAt, "YYYY-MM-DD").isValid()
      ? moment(startedAt, "YYYY-MM-DD").toDate()
      : moment().toDate();

  // ✅ handle expiredAt
  let expire: Date | null;
  if (expiredAt === null) {
    expire = null;
  } else if (expiredAt && moment(expiredAt, "YYYY-MM-DD").isValid()) {
    expire = moment(expiredAt, "YYYY-MM-DD").toDate();
  } else {
    // fallback → hitung dari durasi
    if (subscription.duration === "MONTHLY") {
      expire = moment(start).add(1, "month").toDate();
    } else if (subscription.duration === "YEARLY") {
      expire = moment(start).add(1, "year").toDate();
    } else {
      expire = null;
    }
  }
  // Update owner → simpan nama subscription di Owner
  let ownerSub = null;
  if (user?.owner?.id) {
    await prisma.owner.update({
      where: { id: user.owner.id },
      data: { subscriptionPlan: subscription.name },
    });

    // register subscribe
    ownerSub = await prisma.ownerSubscription.create({
      data: {
        ownerId: user.owner.id,
        subscriptionId: subscription.id,
        startedAt: start,
        expiredAt: expire,
        status: "ACTIVE",
        paymentReference,
      },
    });
  }

  // Karena
  await prisma.user.update({
    where: { id: userId },
    data: { role: "OWNER" },
  });

  return {
    owner: { id: user?.owner?.id, subscriptionPlan: subscription.name },
    ownerSubscription: ownerSub,
  };
};
