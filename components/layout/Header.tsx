"use client";

import { useSession } from "next-auth/react";
import { MobileSidebar } from "@/components/layout/Sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function Header() {
  const { data: session } = useSession();

  const initials = session?.user?.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-md px-4 lg:px-6">
      <MobileSidebar />

      <div className="flex-1" />

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end">
          <p className="text-sm font-medium leading-tight">
            {session?.user?.name || "User"}
          </p>
          <p className="text-xs text-muted-foreground leading-tight">
            {session?.user?.clinicName || session?.user?.email}
          </p>
        </div>

        <Separator orientation="vertical" className="h-8 hidden sm:block" />

        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <Badge
            variant="secondary"
            className="hidden sm:inline-flex text-[10px] font-semibold"
          >
            {session?.user?.role}
          </Badge>
        </div>
      </div>
    </header>
  );
}
