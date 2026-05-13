import { Role, ShipmentStatus } from "@prisma/client";

// Extended session user type
export interface SessionUser {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  clinicName: string | null;
}

// Shipment with relations
export interface ShipmentWithRelations {
  id: string;
  trackingNumber: string;
  patientId: string;
  orderNumber: string;
  doctorId: string | null;
  doctorName: string;
  clinicName: string | null;
  carrierName: string;
  shipmentDate: Date;
  estimatedDelivery: Date | null;
  actualDelivery: Date | null;
  status: ShipmentStatus;
  recipientPhone: string | null;
  recipientEmail: string | null;
  notes: string | null;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  doctor: {
    id: string;
    name: string | null;
    email: string;
    clinicName: string | null;
  } | null;
  statusHistory: StatusHistoryItem[];
  notifications: NotificationLogItem[];
}

export interface StatusHistoryItem {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  description: string | null;
  location: string | null;
  timestamp: Date;
}

export interface NotificationLogItem {
  id: string;
  shipmentId: string;
  type: string;
  recipient: string;
  subject: string | null;
  message: string;
  status: string;
  sentAt: Date;
}

// Upload types
export interface UploadRow {
  trackingNumber: string;
  patientId: string;
  orderNumber: string;
  doctorName: string;
  clinicName?: string;
  carrierName?: string;
  shipmentDate: string;
  estimatedDelivery?: string;
  status?: string;
  recipientPhone?: string;
  recipientEmail?: string;
}

export interface ParsedUploadResult {
  validRows: UploadRow[];
  errorRows: { row: number; data: Record<string, string>; errors: string[] }[];
  totalRows: number;
}

// DHL types
export interface DHLTrackingResult {
  trackingNumber: string;
  status: ShipmentStatus;
  description: string;
  location: string | null;
  timestamp: string;
  estimatedDelivery: string | null;
  events: DHLEvent[];
}

export interface DHLEvent {
  timestamp: string;
  location: string;
  description: string;
  statusCode: string;
}

// Dashboard types
export interface DashboardStats {
  totalShipments: number;
  delivered: number;
  inTransit: number;
  pending: number;
  exceptions: number;
  deliveredPercentage: number;
}

// Filter types
export interface ShipmentFilters {
  status?: ShipmentStatus;
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  carrier?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Pagination
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Status display config
export const STATUS_CONFIG: Record<
  ShipmentStatus,
  { label: string; color: string; bgColor: string; icon: string }
> = {
  SHIPMENT_CREATED: {
    label: "Created",
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    icon: "📦",
  },
  HANDED_OVER_TO_CARRIER: {
    label: "Handed Over",
    color: "text-blue-700",
    bgColor: "bg-blue-100",
    icon: "🤝",
  },
  IN_TRANSIT: {
    label: "In Transit",
    color: "text-amber-700",
    bgColor: "bg-amber-100",
    icon: "🚚",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    color: "text-orange-700",
    bgColor: "bg-orange-100",
    icon: "📬",
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-green-700",
    bgColor: "bg-green-100",
    icon: "✅",
  },
  DELIVERY_EXCEPTION: {
    label: "Exception",
    color: "text-red-700",
    bgColor: "bg-red-100",
    icon: "⚠️",
  },
  FAILED_ATTEMPT: {
    label: "Failed Attempt",
    color: "text-red-700",
    bgColor: "bg-red-100",
    icon: "❌",
  },
};

// Status pipeline order for timeline
export const STATUS_PIPELINE: ShipmentStatus[] = [
  "SHIPMENT_CREATED",
  "HANDED_OVER_TO_CARRIER",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];
