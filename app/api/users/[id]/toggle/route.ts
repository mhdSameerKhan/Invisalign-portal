import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toggleUserActive } from "@/lib/db/users";
import { logActivity } from "@/lib/db/activity";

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
    const user = await toggleUserActive(id);

    await logActivity({
      userId: session.user.id,
      action: user.isActive ? "ACTIVATE_USER" : "DEACTIVATE_USER",
      details: `${user.isActive ? "Activated" : "Deactivated"} user ${user.email}`,
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Toggle user error:", error);
    return NextResponse.json(
      { message: "Failed to update user" },
      { status: 500 }
    );
  }
}
