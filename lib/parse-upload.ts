import Papa from "papaparse";
import * as XLSX from "xlsx";
import { uploadRowSchema } from "@/lib/validations";
import type { ParsedUploadResult, UploadRow } from "@/types";

// Column name mapping (flexible header matching)
const COLUMN_MAP: Record<string, string> = {
  "tracking number": "trackingNumber",
  "tracking_number": "trackingNumber",
  "trackingnumber": "trackingNumber",
  "tracking #": "trackingNumber",
  "tracking no": "trackingNumber",
  "patient id": "patientId",
  "patient_id": "patientId",
  "patientid": "patientId",
  "order number": "orderNumber",
  "order_number": "orderNumber",
  "ordernumber": "orderNumber",
  "order #": "orderNumber",
  "order no": "orderNumber",
  "doctor name": "doctorName",
  "doctor_name": "doctorName",
  "doctorname": "doctorName",
  "doctor": "doctorName",
  "clinic name": "clinicName",
  "clinic_name": "clinicName",
  "clinicname": "clinicName",
  "clinic": "clinicName",
  "carrier name": "carrierName",
  "carrier_name": "carrierName",
  "carriername": "carrierName",
  "carrier": "carrierName",
  "shipment date": "shipmentDate",
  "shipment_date": "shipmentDate",
  "shipmentdate": "shipmentDate",
  "ship date": "shipmentDate",
  "estimated delivery": "estimatedDelivery",
  "estimated_delivery": "estimatedDelivery",
  "estimateddelivery": "estimatedDelivery",
  "estimated delivery date": "estimatedDelivery",
  "est delivery": "estimatedDelivery",
  "est. delivery": "estimatedDelivery",
  "shipment status": "status",
  "shipment_status": "status",
  "status": "status",
  "recipient phone": "recipientPhone",
  "recipient_phone": "recipientPhone",
  "phone": "recipientPhone",
  "recipient email": "recipientEmail",
  "recipient_email": "recipientEmail",
  "email": "recipientEmail",
};

function normalizeColumnName(header: string): string {
  const normalized = header.trim().toLowerCase();
  return COLUMN_MAP[normalized] || normalized;
}

function mapRowData(row: Record<string, string>): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = normalizeColumnName(key);
    mapped[normalizedKey] = (value || "").toString().trim();
  }
  return mapped;
}

// Parse CSV file content
export function parseCSV(content: string): ParsedUploadResult {
  const result = Papa.parse(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => header.trim(),
  });

  return processRows(result.data as Record<string, string>[]);
}

// Parse Excel file buffer
export function parseExcel(buffer: ArrayBuffer): ParsedUploadResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
    raw: false,
    defval: "",
  });

  return processRows(data);
}

// Process and validate rows
function processRows(rawRows: Record<string, string>[]): ParsedUploadResult {
  const validRows: UploadRow[] = [];
  const errorRows: { row: number; data: Record<string, string>; errors: string[] }[] = [];

  for (let i = 0; i < rawRows.length; i++) {
    const mappedRow = mapRowData(rawRows[i]);
    const validation = uploadRowSchema.safeParse(mappedRow);

    if (validation.success) {
      validRows.push(validation.data as UploadRow);
    } else {
      const errors = validation.error.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      errorRows.push({
        row: i + 2, // +2 for header row and 0-indexing
        data: rawRows[i],
        errors,
      });
    }
  }

  return {
    validRows,
    errorRows,
    totalRows: rawRows.length,
  };
}

// Generate sample CSV template
export function generateSampleCSV(): string {
  const headers = [
    "Tracking Number",
    "Patient ID",
    "Order Number",
    "Doctor Name",
    "Clinic Name",
    "Carrier Name",
    "Shipment Date",
    "Estimated Delivery Date",
    "Shipment Status",
  ];

  const sampleRows = [
    [
      "DHL1234567890",
      "PAT-001",
      "ORD-2024-001",
      "Dr. Sarah Johnson",
      "Bright Smile Dental",
      "DHL",
      "2024-01-15",
      "2024-01-22",
      "SHIPMENT_CREATED",
    ],
    [
      "DHL0987654321",
      "PAT-002",
      "ORD-2024-002",
      "Dr. Ahmed Khan",
      "City Dental Clinic",
      "DHL",
      "2024-01-16",
      "2024-01-23",
      "IN_TRANSIT",
    ],
  ];

  return [headers.join(","), ...sampleRows.map((row) => row.join(","))].join(
    "\n"
  );
}
