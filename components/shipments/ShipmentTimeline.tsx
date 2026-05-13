"use client";

import { cn } from "@/lib/utils";
import { STATUS_PIPELINE, STATUS_CONFIG } from "@/types";
import type { StatusHistoryItem } from "@/types";
import type { ShipmentStatus } from "@prisma/client";
import { format } from "date-fns";
import { CheckCircle2, Circle, MapPin } from "lucide-react";

interface ShipmentTimelineProps {
  currentStatus: ShipmentStatus;
  statusHistory: StatusHistoryItem[];
  className?: string;
}

export function ShipmentTimeline({
  currentStatus,
  statusHistory,
  className,
}: ShipmentTimelineProps) {
  const currentIndex = STATUS_PIPELINE.indexOf(currentStatus);
  const isException = ["DELIVERY_EXCEPTION", "FAILED_ATTEMPT"].includes(
    currentStatus
  );

  // Get the history entry for a given status
  const getHistoryEntry = (status: ShipmentStatus) => {
    return statusHistory.find((h) => h.status === status);
  };

  return (
    <div className={cn("space-y-0", className)}>
      {/* Status stepper */}
      <div className="flex items-center justify-between mb-6">
        {STATUS_PIPELINE.map((status, index) => {
          const isCompleted = index <= currentIndex && !isException;
          const isCurrent = status === currentStatus;
          const config = STATUS_CONFIG[status];

          return (
            <div key={status} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300",
                    isCompleted
                      ? "border-[#00B5C8] bg-[#00B5C8] text-white"
                      : isCurrent && isException
                      ? "border-red-500 bg-red-500 text-white"
                      : "border-gray-200 bg-white text-gray-400"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Circle className="h-3 w-3" />
                  )}
                </div>
                <span
                  className={cn(
                    "mt-1.5 text-[10px] font-medium text-center max-w-[80px]",
                    isCompleted ? "text-[#00B5C8]" : "text-muted-foreground"
                  )}
                >
                  {config.label}
                </span>
              </div>
              {index < STATUS_PIPELINE.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 mx-1 transition-all duration-300",
                    index < currentIndex && !isException
                      ? "bg-[#00B5C8]"
                      : "bg-gray-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Exception indicator */}
      {isException && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex items-center gap-2">
          <span>{STATUS_CONFIG[currentStatus].icon}</span>
          <span className="font-medium">
            {STATUS_CONFIG[currentStatus].label}
          </span>
        </div>
      )}

      {/* Detailed history */}
      <div className="space-y-0">
        {statusHistory.map((entry, index) => {
          const config = STATUS_CONFIG[entry.status];

          return (
            <div key={entry.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "h-3 w-3 rounded-full mt-1.5",
                    index === 0 ? "bg-[#00B5C8]" : "bg-gray-200"
                  )}
                />
                {index < statusHistory.length - 1 && (
                  <div className="w-px flex-1 bg-gray-200 min-h-[32px]" />
                )}
              </div>
              <div className="pb-4 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {config?.label || entry.status}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(entry.timestamp), "MMM d, yyyy h:mm a")}
                  </span>
                </div>
                {entry.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {entry.description}
                  </p>
                )}
                {entry.location && (
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {entry.location}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
