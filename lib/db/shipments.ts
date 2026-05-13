import prisma from "@/lib/prisma";
import { ShipmentStatus, Prisma } from "@prisma/client";
import type { ShipmentFilters, PaginatedResult, ShipmentWithRelations } from "@/types";

// Get paginated shipments with filters
export async function getShipments(
  filters: ShipmentFilters,
  doctorId?: string
): Promise<PaginatedResult<ShipmentWithRelations>> {
  const page = filters.page || 1;
  const pageSize = filters.pageSize || 20;
  const skip = (page - 1) * pageSize;

  const where: Prisma.ShipmentWhereInput = {};

  // Doctor filter (for doctor role, only show their shipments)
  if (doctorId) {
    where.doctorId = doctorId;
  }

  // Status filter
  if (filters.status) {
    where.status = filters.status;
  }

  // Date range filter
  if (filters.dateFrom || filters.dateTo) {
    where.shipmentDate = {};
    if (filters.dateFrom) {
      where.shipmentDate.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.shipmentDate.lte = new Date(filters.dateTo);
    }
  }

  // Doctor ID filter (admin filtering by doctor)
  if (filters.doctorId && !doctorId) {
    where.doctorId = filters.doctorId;
  }

  // Carrier filter
  if (filters.carrier) {
    where.carrierName = filters.carrier;
  }

  // Search filter
  if (filters.search) {
    where.OR = [
      { trackingNumber: { contains: filters.search, mode: "insensitive" } },
      { patientId: { contains: filters.search, mode: "insensitive" } },
      { orderNumber: { contains: filters.search, mode: "insensitive" } },
      { doctorName: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  // Sort
  const orderBy: Prisma.ShipmentOrderByWithRelationInput = {};
  if (filters.sortBy) {
    (orderBy as Record<string, string>)[filters.sortBy] = filters.sortOrder || "desc";
  } else {
    orderBy.createdAt = "desc";
  }

  const [data, total] = await Promise.all([
    prisma.shipment.findMany({
      where,
      include: {
        doctor: {
          select: { id: true, name: true, email: true, clinicName: true },
        },
        statusHistory: {
          orderBy: { timestamp: "desc" },
        },
        notifications: {
          orderBy: { sentAt: "desc" },
          take: 10,
        },
      },
      orderBy,
      skip,
      take: pageSize,
    }),
    prisma.shipment.count({ where }),
  ]);

  return {
    data: data as unknown as ShipmentWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// Get single shipment by ID
export async function getShipmentById(
  id: string
): Promise<ShipmentWithRelations | null> {
  const shipment = await prisma.shipment.findUnique({
    where: { id },
    include: {
      doctor: {
        select: { id: true, name: true, email: true, clinicName: true },
      },
      statusHistory: {
        orderBy: { timestamp: "desc" },
      },
      notifications: {
        orderBy: { sentAt: "desc" },
      },
    },
  });

  return shipment as unknown as ShipmentWithRelations | null;
}

// Get shipment by tracking number (for public tracking)
export async function getShipmentByTracking(
  query: string,
  type: "tracking" | "order" | "patient"
): Promise<ShipmentWithRelations | null> {
  let where: Prisma.ShipmentWhereInput = {};

  switch (type) {
    case "tracking":
      where = { trackingNumber: query };
      break;
    case "order":
      where = { orderNumber: query };
      break;
    case "patient":
      where = { patientId: query };
      break;
  }

  const shipment = await prisma.shipment.findFirst({
    where,
    include: {
      doctor: {
        select: { id: true, name: true, email: true, clinicName: true },
      },
      statusHistory: {
        orderBy: { timestamp: "desc" },
      },
      notifications: {
        orderBy: { sentAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return shipment as unknown as ShipmentWithRelations | null;
}

// Update shipment status
export async function updateShipmentStatus(
  id: string,
  status: ShipmentStatus,
  description?: string,
  location?: string
) {
  const [shipment] = await prisma.$transaction([
    prisma.shipment.update({
      where: { id },
      data: {
        status,
        ...(status === "DELIVERED" ? { actualDelivery: new Date() } : {}),
      },
    }),
    prisma.statusHistory.create({
      data: {
        shipmentId: id,
        status,
        description,
        location,
      },
    }),
  ]);

  return shipment;
}

// Get dashboard stats
export async function getDashboardStats(doctorId?: string) {
  const where: Prisma.ShipmentWhereInput = doctorId
    ? { doctorId }
    : {};

  const [total, statusCounts] = await Promise.all([
    prisma.shipment.count({ where }),
    prisma.shipment.groupBy({
      by: ["status"],
      _count: true,
      where,
    }),
  ]);

  const countMap = Object.fromEntries(
    statusCounts.map((s) => [s.status, s._count])
  );

  const delivered = countMap["DELIVERED"] || 0;
  const inTransit = (countMap["IN_TRANSIT"] || 0) + (countMap["OUT_FOR_DELIVERY"] || 0);
  const pending =
    (countMap["SHIPMENT_CREATED"] || 0) +
    (countMap["HANDED_OVER_TO_CARRIER"] || 0);
  const exceptions =
    (countMap["DELIVERY_EXCEPTION"] || 0) +
    (countMap["FAILED_ATTEMPT"] || 0);

  return {
    totalShipments: total,
    delivered,
    inTransit,
    pending,
    exceptions,
    deliveredPercentage: total > 0 ? Math.round((delivered / total) * 100) : 0,
    statusBreakdown: statusCounts.map((s) => ({
      status: s.status,
      count: s._count,
    })),
  };
}

// Get recent shipments for dashboard
export async function getRecentShipments(
  limit: number = 10,
  doctorId?: string
) {
  const where: Prisma.ShipmentWhereInput = doctorId
    ? { doctorId }
    : {};

  return prisma.shipment.findMany({
    where,
    include: {
      doctor: {
        select: { id: true, name: true, email: true, clinicName: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

// Bulk create shipments (for upload)
export async function bulkCreateShipments(
  shipments: Prisma.ShipmentCreateManyInput[]
) {
  return prisma.$transaction(async (tx) => {
    const result = await tx.shipment.createMany({
      data: shipments,
      skipDuplicates: true,
    });

    // Create initial status history for each
    const createdShipments = await tx.shipment.findMany({
      where: {
        trackingNumber: {
          in: shipments.map((s) => s.trackingNumber),
        },
      },
      select: { id: true, status: true },
    });

    await tx.statusHistory.createMany({
      data: createdShipments.map((s) => ({
        shipmentId: s.id,
        status: s.status,
        description: "Shipment created via bulk upload",
      })),
    });

    return result;
  });
}

// Delete shipment
export async function deleteShipment(id: string) {
  return prisma.shipment.delete({ where: { id } });
}

// Delete multiple shipments
export async function deleteShipments(ids: string[]) {
  return prisma.shipment.deleteMany({
    where: { id: { in: ids } },
  });
}
