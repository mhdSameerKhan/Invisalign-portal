import { NextRequest, NextResponse } from "next/server";
import { getShipmentByTracking } from "@/lib/db/shipments";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const type = (searchParams.get("type") || "tracking") as
      | "tracking"
      | "order"
      | "patient";

    if (!query) {
      return NextResponse.json(
        { message: "Query parameter is required" },
        { status: 400 }
      );
    }

    const shipment = await getShipmentByTracking(query, type);

    if (!shipment) {
      return NextResponse.json(
        { message: "Shipment not found", shipment: null },
        { status: 200 }
      );
    }

    // Remove sensitive data for public endpoint
    const sanitized = {
      ...shipment,
      recipientEmail: undefined,
      recipientPhone: undefined,
      doctor: shipment.doctor
        ? {
            name: shipment.doctor.name,
            clinicName: shipment.doctor.clinicName,
          }
        : null,
      notifications: undefined,
    };

    return NextResponse.json(
      { shipment: sanitized },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("Track API error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
