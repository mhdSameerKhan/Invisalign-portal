"use client";

import { useSession } from "next-auth/react";
import { Role } from "@prisma/client";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, allowedRoles, fallback }: RoleGuardProps) {
  const { data: session } = useSession();

  if (!session?.user) return null;

  if (!allowedRoles.includes(session.user.role as Role)) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}
