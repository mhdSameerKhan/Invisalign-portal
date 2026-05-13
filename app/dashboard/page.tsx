import { auth } from "@/lib/auth";
import { getDashboardStats, getRecentShipments } from "@/lib/db/shipments";
import { DashboardContent } from "./dashboard-content";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";
  const doctorId = isAdmin ? undefined : session?.user?.id;

  const [stats, recentShipments] = await Promise.all([
    getDashboardStats(doctorId),
    getRecentShipments(10, doctorId),
  ]);

  return (
    <DashboardContent
      stats={stats}
      recentShipments={JSON.parse(JSON.stringify(recentShipments))}
      isAdmin={isAdmin}
      userName={session?.user?.name || "User"}
    />
  );
}
