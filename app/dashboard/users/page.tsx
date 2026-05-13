import { auth } from "@/lib/auth";
import { getUsers } from "@/lib/db/users";
import { UsersContent } from "./users-content";
import type { Role } from "@prisma/client";

export const metadata = {
  title: "User Management",
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return <div>Access denied</div>;
  }

  const params = await searchParams;

  const result = await getUsers({
    search: params.search,
    role: params.role as Role | undefined,
    page: params.page ? parseInt(params.page) : 1,
    pageSize: 20,
  });

  return (
    <UsersContent
      users={JSON.parse(JSON.stringify(result.data))}
      total={result.total}
      page={result.page}
      totalPages={result.totalPages}
    />
  );
}
