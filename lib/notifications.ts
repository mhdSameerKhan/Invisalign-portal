import { Resend } from "resend";
import prisma from "@/lib/prisma";
import { ShipmentStatus } from "@prisma/client";

const resend = new Resend(process.env.RESEND_API_KEY);

interface NotificationTarget {
  email?: string;
  phone?: string;
  name?: string;
}

// Send email notification
export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  shipmentId: string;
}) {
  // NOTIFICATIONS ON HOLD: Return early
  return { success: true, message: "Email notifications are currently inactive." };
  
  try {
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "notifications@invisalign-portal.com",
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    // Log success
    await prisma.notificationLog.create({
      data: {
        shipmentId: params.shipmentId,
        type: "email",
        recipient: params.to,
        subject: params.subject,
        message: params.html,
        status: "sent",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);

    // Log failure
    await prisma.notificationLog.create({
      data: {
        shipmentId: params.shipmentId,
        type: "email",
        recipient: params.to,
        subject: params.subject,
        message: params.html,
        status: "failed",
      },
    });

    return { success: false, error };
  }
}

// Send SMS notification via Twilio
export async function sendSMS(params: {
  to: string;
  message: string;
  shipmentId: string;
}) {
  // NOTIFICATIONS ON HOLD: Return early
  return { success: true, message: "SMS notifications are currently inactive." };
  
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      throw new Error("Twilio credentials not configured");
    }

    const twilio = await import("twilio");
    const client = twilio.default(accountSid, authToken);

    await client.messages.create({
      body: params.message,
      from: fromNumber,
      to: params.to,
    });

    // Log success
    await prisma.notificationLog.create({
      data: {
        shipmentId: params.shipmentId,
        type: "sms",
        recipient: params.to,
        message: params.message,
        status: "sent",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("SMS send error:", error);

    // Log failure
    await prisma.notificationLog.create({
      data: {
        shipmentId: params.shipmentId,
        type: "sms",
        recipient: params.to,
        message: params.message,
        status: "failed",
      },
    });

    return { success: false, error };
  }
}

// Generate shipment email HTML
function generateShipmentEmailHTML(data: {
  orderNumber: string;
  trackingNumber: string;
  status: string;
  statusLabel: string;
  doctorName: string;
  estimatedDelivery?: string;
  trackingUrl: string;
}) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,sans-serif;">
      <div style="max-width:600px;margin:0 auto;padding:20px;">
        <div style="background:linear-gradient(135deg,#00B5C8,#0891b2);padding:30px;border-radius:12px 12px 0 0;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">🦷 Invisalign Tracking</h1>
          <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;">Shipment Status Update</p>
        </div>
        <div style="background:white;padding:30px;border-radius:0 0 12px 12px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:16px;margin-bottom:20px;text-align:center;">
            <p style="margin:0;color:#0d9488;font-weight:bold;font-size:18px;">${data.statusLabel}</p>
          </div>
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Order Number</td>
              <td style="padding:10px 0;font-weight:bold;border-bottom:1px solid #f3f4f6;">${data.orderNumber}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Tracking Number</td>
              <td style="padding:10px 0;font-weight:bold;border-bottom:1px solid #f3f4f6;">${data.trackingNumber}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Doctor</td>
              <td style="padding:10px 0;font-weight:bold;border-bottom:1px solid #f3f4f6;">${data.doctorName}</td>
            </tr>
            ${data.estimatedDelivery ? `
            <tr>
              <td style="padding:10px 0;color:#6b7280;">Est. Delivery</td>
              <td style="padding:10px 0;font-weight:bold;">${data.estimatedDelivery}</td>
            </tr>
            ` : ""}
          </table>
          <div style="text-align:center;margin-top:24px;">
            <a href="${data.trackingUrl}" style="display:inline-block;background:#00B5C8;color:white;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:bold;">
              Track Shipment
            </a>
          </div>
        </div>
        <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px;">
          Invisalign Tracking Portal — Automated Notification
        </p>
      </div>
    </body>
    </html>
  `;
}

// Trigger notifications on status change
export async function triggerStatusNotifications(shipment: {
  id: string;
  trackingNumber: string;
  orderNumber: string;
  doctorName: string;
  status: ShipmentStatus;
  estimatedDelivery?: Date | null;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  doctor?: { email: string; phone?: string | null } | null;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const trackingUrl = `${appUrl}/track?q=${shipment.trackingNumber}`;
  const statusLabels: Record<string, string> = {
    SHIPMENT_CREATED: "Shipment Created",
    HANDED_OVER_TO_CARRIER: "Handed Over to Carrier",
    IN_TRANSIT: "In Transit",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    DELIVERY_EXCEPTION: "Delivery Exception",
    FAILED_ATTEMPT: "Failed Delivery Attempt",
  };

  const statusLabel = statusLabels[shipment.status] || shipment.status;
  const emailHTML = generateShipmentEmailHTML({
    orderNumber: shipment.orderNumber,
    trackingNumber: shipment.trackingNumber,
    status: shipment.status,
    statusLabel,
    doctorName: shipment.doctorName,
    estimatedDelivery: shipment.estimatedDelivery
      ? shipment.estimatedDelivery.toLocaleDateString()
      : undefined,
    trackingUrl,
  });

  const promises: Promise<{ success: boolean }>[] = [];

  // Determine who to notify based on status
  const notifyDoctor = [
    "HANDED_OVER_TO_CARRIER",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "DELIVERY_EXCEPTION",
    "FAILED_ATTEMPT",
  ].includes(shipment.status);

  const notifyPatient = [
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ].includes(shipment.status);

  // Email notifications
  if (notifyDoctor && shipment.doctor?.email) {
    promises.push(
      sendEmail({
        to: shipment.doctor.email,
        subject: `Shipment ${statusLabel} — Order ${shipment.orderNumber}`,
        html: emailHTML,
        shipmentId: shipment.id,
      })
    );
  }

  if (notifyPatient && shipment.recipientEmail) {
    promises.push(
      sendEmail({
        to: shipment.recipientEmail,
        subject: `Your Invisalign Shipment is ${statusLabel}`,
        html: emailHTML,
        shipmentId: shipment.id,
      })
    );
  }

  // SMS notifications
  const smsMessage = `Your Invisalign shipment [${shipment.orderNumber}] is now ${statusLabel}. Track: ${trackingUrl}`;

  if (notifyDoctor && shipment.doctor?.phone) {
    promises.push(
      sendSMS({
        to: shipment.doctor.phone,
        message: smsMessage,
        shipmentId: shipment.id,
      })
    );
  }

  if (notifyPatient && shipment.recipientPhone) {
    promises.push(
      sendSMS({
        to: shipment.recipientPhone,
        message: smsMessage,
        shipmentId: shipment.id,
      })
    );
  }

  // Fire all notifications concurrently
  if (promises.length > 0) {
    await Promise.allSettled(promises);
  }
}
