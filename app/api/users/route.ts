import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createUser, getUsers } from "@/lib/db/users";
import { logActivity } from "@/lib/db/activity";
import { createUserSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const result = await getUsers({
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1,
      pageSize: 20,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Users GET error:", error);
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
    const validation = createUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const user = await createUser(validation.data);

    await logActivity({
      userId: session.user.id,
      action: "CREATE_USER",
      details: `Created user ${user.email} with role ${user.role}`,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: unknown) {
    console.error("Users POST error:", error);
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "A user with this email already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Failed to create user" },
      { status: 500 }
    );
  }
}
