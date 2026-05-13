import * as XLSX from "xlsx";
import type { ShipmentWithRelations } from "@/types";
import { STATUS_CONFIG } from "@/types";

// Export shipments to Excel buffer
export function exportToExcel(
  shipments: ShipmentWithRelations[],
  filename?: string
): Buffer {
  const data = shipments.map((s) => ({
    "Order Number": s.orderNumber,
    "Tracking Number": s.trackingNumber,
    "Patient ID": s.patientId,
    "Doctor Name": s.doctorName,
    "Clinic Name": s.clinicName || "",
    "Carrier": s.carrierName,
    "Status": STATUS_CONFIG[s.status]?.label || s.status,
    "Shipment Date": s.shipmentDate
      ? new Date(s.shipmentDate).toLocaleDateString()
      : "",
    "Estimated Delivery": s.estimatedDelivery
      ? new Date(s.estimatedDelivery).toLocaleDateString()
      : "",
    "Actual Delivery": s.actualDelivery
      ? new Date(s.actualDelivery).toLocaleDateString()
      : "",
    "Recipient Email": s.recipientEmail || "",
    "Recipient Phone": s.recipientPhone || "",
    "Notes": s.notes || "",
    "Last Synced": s.lastSyncedAt
      ? new Date(s.lastSyncedAt).toLocaleString()
      : "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Auto-size columns
  const maxWidths = Object.keys(data[0] || {}).map((key) => {
    const maxDataLength = Math.max(
      key.length,
      ...data.map((row) => String((row as Record<string, string>)[key] || "").length)
    );
    return { wch: Math.min(maxDataLength + 2, 40) };
  });
  worksheet["!cols"] = maxWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Shipments");

  return Buffer.from(
    XLSX.write(workbook, { bookType: "xlsx", type: "buffer" })
  );
}

// Export to CSV string
export function exportToCSV(shipments: ShipmentWithRelations[]): string {
  const headers = [
    "Order Number",
    "Tracking Number",
    "Patient ID",
    "Doctor Name",
    "Clinic Name",
    "Carrier",
    "Status",
    "Shipment Date",
    "Estimated Delivery",
    "Actual Delivery",
    "Recipient Email",
    "Recipient Phone",
    "Notes",
  ];

  const rows = shipments.map((s) =>
    [
      s.orderNumber,
      s.trackingNumber,
      s.patientId,
      s.doctorName,
      s.clinicName || "",
      s.carrierName,
      STATUS_CONFIG[s.status]?.label || s.status,
      s.shipmentDate ? new Date(s.shipmentDate).toLocaleDateString() : "",
      s.estimatedDelivery
        ? new Date(s.estimatedDelivery).toLocaleDateString()
        : "",
      s.actualDelivery
        ? new Date(s.actualDelivery).toLocaleDateString()
        : "",
      s.recipientEmail || "",
      s.recipientPhone || "",
      `"${(s.notes || "").replace(/"/g, '""')}"`,
    ].join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}
