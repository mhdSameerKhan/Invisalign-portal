import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getShipmentById } from "@/lib/db/shipments";
import { triggerStatusNotifications } from "@/lib/notifications";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const shipment = await getShipmentById(id);

    if (!shipment) {
      return NextResponse.json(
        { message: "Shipment not found" },
        { status: 404 }
      );
    }

    await triggerStatusNotifications({
      id: shipment.id,
      trackingNumber: shipment.trackingNumber,
      orderNumber: shipment.orderNumber,
      doctorName: shipment.doctorName,
      status: shipment.status,
      estimatedDelivery: shipment.estimatedDelivery,
      recipientEmail: shipment.recipientEmail,
      recipientPhone: shipment.recipientPhone,
      doctor: shipment.doctor
        ? { email: shipment.doctor.email, phone: null }
        : null,
    });

    return NextResponse.json({ message: "Notifications sent" });
  } catch (error) {
    console.error("Notify error:", error);
    return NextResponse.json(
      { message: "Failed to send notifications" },
      { status: 500 }
    );
  }
}
