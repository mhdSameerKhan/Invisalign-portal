import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getShipmentById, deleteShipment } from "@/lib/db/shipments";
import prisma from "@/lib/prisma";
import { logActivity } from "@/lib/db/activity";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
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

    // Doctor can only view their own shipments
    if (
      session.user.role !== "ADMIN" &&
      shipment.doctorId !== session.user.id
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(shipment);
  } catch (error) {
    console.error("Shipment GET error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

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
    const body = await request.json();

    const shipment = await prisma.shipment.update({
      where: { id },
      data: {
        ...body,
        shipmentDate: body.shipmentDate
          ? new Date(body.shipmentDate)
          : undefined,
        estimatedDelivery: body.estimatedDelivery
          ? new Date(body.estimatedDelivery)
          : undefined,
      },
    });

    await logActivity({
      userId: session.user.id,
      action: "UPDATE_SHIPMENT",
      details: `Updated shipment ${shipment.trackingNumber}`,
    });

    return NextResponse.json(shipment);
  } catch (error) {
    console.error("Shipment PUT error:", error);
    return NextResponse.json(
      { message: "Failed to update shipment" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    await deleteShipment(id);

    await logActivity({
      userId: session.user.id,
      action: "DELETE_SHIPMENT",
      details: `Deleted shipment ${shipment.trackingNumber}`,
    });

    return NextResponse.json({ message: "Shipment deleted" });
  } catch (error) {
    console.error("Shipment DELETE error:", error);
    return NextResponse.json(
      { message: "Failed to delete shipment" },
      { status: 500 }
    );
  }
}
