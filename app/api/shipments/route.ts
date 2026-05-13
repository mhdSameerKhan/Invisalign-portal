import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getShipments } from "@/lib/db/shipments";
import prisma from "@/lib/prisma";
import type { ShipmentStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const isAdmin = session.user.role === "ADMIN";
    const doctorId = isAdmin ? undefined : session.user.id;

    const result = await getShipments(
      {
        status: searchParams.get("status") as ShipmentStatus | undefined,
        dateFrom: searchParams.get("dateFrom") || undefined,
        dateTo: searchParams.get("dateTo") || undefined,
        doctorId: searchParams.get("doctorId") || undefined,
        carrier: searchParams.get("carrier") || undefined,
        search: searchParams.get("search") || undefined,
        page: searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1,
        pageSize: 20,
        sortBy: searchParams.get("sortBy") || undefined,
        sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
      },
      doctorId
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Shipments GET error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const shipment = await prisma.shipment.create({
      data: {
        ...body,
        shipmentDate: new Date(body.shipmentDate),
        estimatedDelivery: body.estimatedDelivery
          ? new Date(body.estimatedDelivery)
          : null,
      },
    });

    // Create initial status history
    await prisma.statusHistory.create({
      data: {
        shipmentId: shipment.id,
        status: shipment.status,
        description: "Shipment created",
      },
    });

    return NextResponse.json(shipment, { status: 201 });
  } catch (error) {
    console.error("Shipments POST error:", error);
    return NextResponse.json(
      { message: "Failed to create shipment" },
      { status: 500 }
    );
  }
}
