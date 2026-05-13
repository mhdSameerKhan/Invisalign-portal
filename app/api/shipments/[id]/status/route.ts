import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateShipmentStatus, getShipmentById } from "@/lib/db/shipments";
import { triggerStatusNotifications } from "@/lib/notifications";
import { logActivity } from "@/lib/db/activity";
import type { ShipmentStatus } from "@prisma/client";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { status, description, location } = await request.json();

    // Update status
    const shipment = await updateShipmentStatus(
      id,
      status as ShipmentStatus,
      description,
      location
    );

    // Fetch full shipment for notifications
    const fullShipment = await getShipmentById(id);

    // Trigger notifications
    if (fullShipment) {
      triggerStatusNotifications({
        id: fullShipment.id,
        trackingNumber: fullShipment.trackingNumber,
        orderNumber: fullShipment.orderNumber,
        doctorName: fullShipment.doctorName,
        status: fullShipment.status,
        estimatedDelivery: fullShipment.estimatedDelivery,
        recipientEmail: fullShipment.recipientEmail,
        recipientPhone: fullShipment.recipientPhone,
        doctor: fullShipment.doctor
          ? { email: fullShipment.doctor.email, phone: null }
          : null,
      }).catch(console.error); // Fire and forget
    }

    await logActivity({
      userId: session.user.id,
      action: "UPDATE_STATUS",
      details: `Updated shipment ${shipment.trackingNumber} status to ${status}`,
    });

    return NextResponse.json(shipment);
  } catch (error) {
    console.error("Status update error:", error);
    return NextResponse.json(
      { message: "Failed to update status" },
      { status: 500 }
    );
  }
}
