import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { SettingsContent } from "./settings-content";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  // Get system info
  const [totalShipments, totalUsers, lastSync] = await Promise.all([
    prisma.shipment.count(),
    prisma.user.count(),
    prisma.shipment.findFirst({
      where: { lastSyncedAt: { not: null } },
      orderBy: { lastSyncedAt: "desc" },
      select: { lastSyncedAt: true },
    }),
  ]);

  return (
    <SettingsContent
      isAdmin={isAdmin}
      systemInfo={{
        totalShipments,
        totalUsers,
        lastDHLSync: lastSync?.lastSyncedAt
          ? lastSync.lastSyncedAt.toISOString()
          : null,
      }}
    />
  );
}
