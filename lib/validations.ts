import { z } from "zod";

// Login
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Create user
export const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  role: z.enum(["ADMIN", "DOCTOR", "PATIENT"]),
  clinicName: z.string().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

// Update user
export const updateUserSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  role: z.enum(["ADMIN", "DOCTOR", "PATIENT"]).optional(),
  clinicName: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// Shipment
export const createShipmentSchema = z.object({
  trackingNumber: z.string().min(1, "Tracking number is required"),
  patientId: z.string().min(1, "Patient ID is required"),
  orderNumber: z.string().min(1, "Order number is required"),
  doctorName: z.string().min(1, "Doctor name is required"),
  clinicName: z.string().optional(),
  carrierName: z.string().default("DHL"),
  shipmentDate: z.string().min(1, "Shipment date is required"),
  estimatedDelivery: z.string().optional(),
  status: z
    .enum([
      "SHIPMENT_CREATED",
      "HANDED_OVER_TO_CARRIER",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "DELIVERY_EXCEPTION",
      "FAILED_ATTEMPT",
    ])
    .default("SHIPMENT_CREATED"),
  recipientPhone: z.string().optional(),
  recipientEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  notes: z.string().optional(),
});

export type CreateShipmentInput = z.infer<typeof createShipmentSchema>;

// Update shipment
export const updateShipmentSchema = createShipmentSchema.partial();

export type UpdateShipmentInput = z.infer<typeof updateShipmentSchema>;

// Status update
export const updateStatusSchema = z.object({
  status: z.enum([
    "SHIPMENT_CREATED",
    "HANDED_OVER_TO_CARRIER",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "DELIVERY_EXCEPTION",
    "FAILED_ATTEMPT",
  ]),
  description: z.string().optional(),
  location: z.string().optional(),
});

export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;

// Upload row validation
export const uploadRowSchema = z.object({
  trackingNumber: z.string().min(1, "Tracking number is required"),
  patientId: z.string().min(1, "Patient ID is required"),
  orderNumber: z.string().min(1, "Order number is required"),
  doctorName: z.string().min(1, "Doctor name is required"),
  clinicName: z.string().optional().default(""),
  carrierName: z.string().optional().default("DHL"),
  shipmentDate: z.string().min(1, "Shipment date is required"),
  estimatedDelivery: z.string().optional().default(""),
  status: z.string().optional().default("SHIPMENT_CREATED"),
  recipientPhone: z.string().optional().default(""),
  recipientEmail: z.string().optional().default(""),
});

// Public tracking search
export const trackingSearchSchema = z.object({
  query: z.string().min(1, "Please enter a tracking number, order number, or patient ID"),
  type: z.enum(["tracking", "order", "patient"]).default("tracking"),
});

export type TrackingSearchInput = z.infer<typeof trackingSearchSchema>;

// Report filters
export const reportFilterSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  status: z.string().optional(),
  carrier: z.string().optional(),
  doctorId: z.string().optional(),
});

export type ReportFilterInput = z.infer<typeof reportFilterSchema>;
