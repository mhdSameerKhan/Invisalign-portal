"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/types";
import type { ShipmentStatus } from "@prisma/client";

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
  className?: string;
  showIcon?: boolean;
}

export function ShipmentStatusBadge({
  status,
  className,
  showIcon = true,
}: ShipmentStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  if (!config) return <Badge variant="secondary">{status}</Badge>;

  return (
    <Badge
      className={cn(
        "font-medium border-0 gap-1",
        config.bgColor,
        config.color,
        className
      )}
    >
      {showIcon && <span className="text-xs">{config.icon}</span>}
      {config.label}
    </Badge>
  );
}
