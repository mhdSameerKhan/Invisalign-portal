import { auth } from "@/lib/auth";
import { getShipments } from "@/lib/db/shipments";
import { getDoctors } from "@/lib/db/users";
import { ShipmentListContent } from "./shipments-content";
import type { ShipmentStatus } from "@prisma/client";

export const metadata = {
  title: "Shipments",
};

export default async function ShipmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";
  const doctorId = isAdmin ? undefined : session?.user?.id;
  const params = await searchParams;

  const filters = {
    status: params.status as ShipmentStatus | undefined,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    doctorId: params.doctorId,
    carrier: params.carrier,
    search: params.search,
    page: params.page ? parseInt(params.page) : 1,
    pageSize: 20,
    sortBy: params.sortBy,
    sortOrder: (params.sortOrder as "asc" | "desc") || "desc",
  };

  const [result, doctors] = await Promise.all([
    getShipments(filters, doctorId),
    isAdmin ? getDoctors() : Promise.resolve([]),
  ]);

  return (
    <ShipmentListContent
      shipments={JSON.parse(JSON.stringify(result.data))}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
      doctors={JSON.parse(JSON.stringify(doctors))}
      isAdmin={isAdmin}
      filters={filters}
    />
  );
}
