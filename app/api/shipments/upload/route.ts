import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { bulkCreateShipments } from "@/lib/db/shipments";
import { logActivity } from "@/lib/db/activity";
import type { UploadRow } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { shipments } = (await request.json()) as {
      shipments: UploadRow[];
    };

    if (!shipments || shipments.length === 0) {
      return NextResponse.json(
        { message: "No shipment data provided" },
        { status: 400 }
      );
    }

    const prismaData = shipments.map((row) => ({
      trackingNumber: row.trackingNumber,
      patientId: row.patientId,
      orderNumber: row.orderNumber,
      doctorName: row.doctorName,
      clinicName: row.clinicName || null,
      carrierName: row.carrierName || "DHL",
      shipmentDate: new Date(row.shipmentDate),
      estimatedDelivery: row.estimatedDelivery
        ? new Date(row.estimatedDelivery)
        : null,
      status: (row.status as "SHIPMENT_CREATED") || "SHIPMENT_CREATED",
      recipientPhone: row.recipientPhone || null,
      recipientEmail: row.recipientEmail || null,
    }));

    const result = await bulkCreateShipments(prismaData);

    await logActivity({
      userId: session.user.id,
      action: "UPLOAD_SHIPMENTS",
      details: `Uploaded ${result.count} shipments from file`,
    });

    return NextResponse.json({ count: result.count });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { message: "Failed to upload shipments" },
      { status: 500 }
    );
  }
}
