import prisma from "@/lib/prisma";

// Log an activity
export async function logActivity(data: {
  userId?: string;
  action: string;
  details?: string;
  ipAddress?: string;
}) {
  return prisma.activityLog.create({ data });
}

// Get activity logs
export async function getActivityLogs(params: {
  userId?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = params.page || 1;
  const pageSize = params.pageSize || 50;
  const skip = (page - 1) * pageSize;

  const where = params.userId ? { userId: params.userId } : {};

  const [data, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.activityLog.count({ where }),
  ]);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
