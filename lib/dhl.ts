import type { DHLTrackingResult, DHLEvent } from "@/types";
import { ShipmentStatus } from "@prisma/client";

const DHL_API_URL = process.env.DHL_API_URL || "https://api.dhl.com/track/shipments";
const DHL_API_KEY = process.env.DHL_API_KEY;

// Map DHL status codes to our ShipmentStatus enum
function mapDHLStatus(statusCode: string): ShipmentStatus {
  const mapping: Record<string, ShipmentStatus> = {
    pre_transit: "SHIPMENT_CREATED",
    transit: "IN_TRANSIT",
    delivered: "DELIVERED",
    failure: "DELIVERY_EXCEPTION",
    out_for_delivery: "OUT_FOR_DELIVERY",
    handed_in: "HANDED_OVER_TO_CARRIER",
    unknown: "SHIPMENT_CREATED",
  };

  const normalizedCode = statusCode.toLowerCase().replace(/[-\s]/g, "_");

  // Check direct mapping
  if (mapping[normalizedCode]) {
    return mapping[normalizedCode];
  }

  // Partial matching
  if (normalizedCode.includes("deliver") && normalizedCode.includes("out")) {
    return "OUT_FOR_DELIVERY";
  }
  if (normalizedCode.includes("delivered")) {
    return "DELIVERED";
  }
  if (normalizedCode.includes("transit")) {
    return "IN_TRANSIT";
  }
  if (normalizedCode.includes("exception") || normalizedCode.includes("fail")) {
    return "DELIVERY_EXCEPTION";
  }
  if (normalizedCode.includes("pickup") || normalizedCode.includes("handed")) {
    return "HANDED_OVER_TO_CARRIER";
  }

  return "IN_TRANSIT";
}

// Fetch tracking status from DHL API
export async function fetchDHLStatus(
  trackingNumber: string
): Promise<DHLTrackingResult | null> {
  if (!DHL_API_KEY) {
    console.warn("DHL API key not configured, skipping DHL tracking");
    return null;
  }

  try {
    const response = await fetch(
      `${DHL_API_URL}?trackingNumber=${encodeURIComponent(trackingNumber)}`,
      {
        headers: {
          "DHL-API-Key": DHL_API_KEY,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000), // 10s timeout
      }
    );

    if (!response.ok) {
      console.error(
        `DHL API error for ${trackingNumber}: ${response.status} ${response.statusText}`
      );
      return null;
    }

    const data = await response.json();

    if (!data.shipments || data.shipments.length === 0) {
      return null;
    }

    const shipment = data.shipments[0];
    const latestStatus = shipment.status || {};
    const events: DHLEvent[] = (shipment.events || []).map(
      (event: Record<string, unknown>) => ({
        timestamp: (event.timestamp as string) || new Date().toISOString(),
        location: (event.location as { address?: { addressLocality?: string } })?.address
          ?.addressLocality || "Unknown",
        description: (event.description as string) || "Status update",
        statusCode: (event.statusCode as string) || "unknown",
      })
    );

    return {
      trackingNumber,
      status: mapDHLStatus(latestStatus.statusCode || "unknown"),
      description: latestStatus.description || "Status update",
      location:
        latestStatus.location?.address?.addressLocality || null,
      timestamp: latestStatus.timestamp || new Date().toISOString(),
      estimatedDelivery:
        shipment.estimatedTimeOfDelivery || null,
      events,
    };
  } catch (error) {
    // Graceful degradation — if DHL API is unavailable, log and continue
    console.error(`DHL API fetch failed for ${trackingNumber}:`, error);
    return null;
  }
}
