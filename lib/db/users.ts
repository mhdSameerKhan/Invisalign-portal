import prisma from "@/lib/prisma";
import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

// Get paginated users
export async function getUsers(params: {
  search?: string;
  role?: Role;
  page?: number;
  pageSize?: number;
}) {
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;
  const skip = (page - 1) * pageSize;

  const where: Prisma.UserWhereInput = {};

  if (params.role) {
    where.role = params.role;
  }

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { email: { contains: params.search, mode: "insensitive" } },
      { clinicName: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        clinicName: true,
        isActive: true,
        createdAt: true,
        _count: { select: { shipments: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// Get user by ID
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      clinicName: true,
      isActive: true,
      createdAt: true,
      _count: { select: { shipments: true } },
    },
  });
}

// Create user
export async function createUser(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: Role;
  clinicName?: string;
}) {
  const hashedPassword = await bcrypt.hash(data.password, 12);

  return prisma.user.create({
    data: {
      ...data,
      password: hashedPassword,
    },
  });
}

// Update user
export async function updateUser(
  id: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    role?: Role;
    clinicName?: string;
    isActive?: boolean;
  }
) {
  return prisma.user.update({
    where: { id },
    data,
  });
}

// Toggle user active status
export async function toggleUserActive(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error("User not found");

  return prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
  });
}

// Get all doctors (for dropdowns)
export async function getDoctors() {
  return prisma.user.findMany({
    where: { role: "DOCTOR", isActive: true },
    select: {
      id: true,
      name: true,
      email: true,
      clinicName: true,
    },
    orderBy: { name: "asc" },
  });
}
