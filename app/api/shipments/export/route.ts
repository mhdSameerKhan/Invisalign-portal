import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getShipments } from "@/lib/db/shipments";
import { exportToExcel } from "@/lib/export";
import { logActivity } from "@/lib/db/activity";
import type { ShipmentStatus } from "@prisma/client";
import type { ShipmentWithRelations } from "@/types";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids");

    let shipments: ShipmentWithRelations[];

    if (idsParam) {
      // Export specific IDs
      const ids = idsParam.split(",");
      const results = await prisma.shipment.findMany({
        where: { id: { in: ids } },
        include: {
          doctor: {
            select: { id: true, name: true, email: true, clinicName: true },
          },
          statusHistory: { orderBy: { timestamp: "desc" } },
          notifications: { orderBy: { sentAt: "desc" } },
        },
      });
      shipments = results as unknown as ShipmentWithRelations[];
    } else {
      // Export filtered
      const result = await getShipments({
        status: searchParams.get("status") as ShipmentStatus | undefined,
        dateFrom: searchParams.get("dateFrom") || undefined,
        dateTo: searchParams.get("dateTo") || undefined,
        doctorId: searchParams.get("doctorId") || undefined,
        carrier: searchParams.get("carrier") || undefined,
        search: searchParams.get("search") || undefined,
        page: 1,
        pageSize: 10000, // Export all matching
      });
      shipments = result.data;
    }

    const buffer = exportToExcel(shipments);

    await logActivity({
      userId: session.user.id,
      action: "EXPORT_REPORT",
      details: `Exported ${shipments.length} shipments to Excel`,
    });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename=shipments-report-${new Date().toISOString().split("T")[0]}.xlsx`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { message: "Failed to export" },
      { status: 500 }
    );
  }
}
