import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db/shipments";
import { ReportsContent } from "./reports-content";

export const metadata = {
  title: "Reports",
};

export default async function ReportsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return <div>Access denied</div>;
  }

  const stats = await getDashboardStats();

  return <ReportsContent stats={stats} />;
}
