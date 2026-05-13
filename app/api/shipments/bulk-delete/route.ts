import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteShipments } from "@/lib/db/shipments";
import { logActivity } from "@/lib/db/activity";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { ids } = await request.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { message: "No IDs provided" },
        { status: 400 }
      );
    }

    await deleteShipments(ids);

    await logActivity({
      userId: session.user.id,
      action: "BULK_DELETE_SHIPMENTS",
      details: `Deleted ${ids.length} shipments`,
    });

    return NextResponse.json({ message: `${ids.length} shipments deleted` });
  } catch (error) {
    console.error("Bulk delete error:", error);
    return NextResponse.json(
      { message: "Failed to delete shipments" },
      { status: 500 }
    );
  }
}
