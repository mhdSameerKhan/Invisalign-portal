import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { fetchDHLStatus } from "@/lib/dhl";
import { updateShipmentStatus } from "@/lib/db/shipments";
import { triggerStatusNotifications } from "@/lib/notifications";
import { logActivity } from "@/lib/db/activity";

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Get all non-final shipments
    const shipments = await prisma.shipment.findMany({
      where: {
        status: {
          notIn: ["DELIVERED", "DELIVERY_EXCEPTION"],
        },
        carrierName: "DHL",
      },
      include: {
        doctor: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    let updated = 0;
    let failed = 0;

    for (const shipment of shipments) {
      try {
        const dhlResult = await fetchDHLStatus(shipment.trackingNumber);

        if (!dhlResult) {
          failed++;
          continue;
        }

        // Only update if status has changed
        if (dhlResult.status !== shipment.status) {
          await updateShipmentStatus(
            shipment.id,
            dhlResult.status,
            dhlResult.description,
            dhlResult.location || undefined
          );

          // Update last synced time and estimated delivery
          await prisma.shipment.update({
            where: { id: shipment.id },
            data: {
              lastSyncedAt: new Date(),
              estimatedDelivery: dhlResult.estimatedDelivery
                ? new Date(dhlResult.estimatedDelivery)
                : shipment.estimatedDelivery,
            },
          });

          // Trigger notifications
          await triggerStatusNotifications({
            id: shipment.id,
            trackingNumber: shipment.trackingNumber,
            orderNumber: shipment.orderNumber,
            doctorName: shipment.doctorName,
            status: dhlResult.status,
            estimatedDelivery: shipment.estimatedDelivery,
            recipientEmail: shipment.recipientEmail,
            recipientPhone: shipment.recipientPhone,
            doctor: shipment.doctor
              ? { email: shipment.doctor.email, phone: shipment.doctor.phone }
              : null,
          }).catch(console.error);

          updated++;
        } else {
          // Just update sync time
          await prisma.shipment.update({
            where: { id: shipment.id },
            data: { lastSyncedAt: new Date() },
          });
        }
      } catch (error) {
        console.error(
          `Failed to sync ${shipment.trackingNumber}:`,
          error
        );
        failed++;
      }
    }

    await logActivity({
      action: "DHL_SYNC",
      details: `Synced ${shipments.length} shipments: ${updated} updated, ${failed} failed`,
    });

    return NextResponse.json({
      message: "DHL sync complete",
      total: shipments.length,
      updated,
      failed,
    });
  } catch (error) {
    console.error("DHL sync cron error:", error);
    return NextResponse.json(
      { message: "DHL sync failed" },
      { status: 500 }
    );
  }
}
