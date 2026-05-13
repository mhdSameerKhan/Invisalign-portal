import { ShipmentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@invisalign.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@invisalign.com",
      password: adminPassword,
      role: "ADMIN",
      clinicName: "Invisalign HQ",
      phone: "+1234567890",
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Create doctor users
  const doctorPassword = await bcrypt.hash("Doctor123!", 12);
  const doctor1 = await prisma.user.upsert({
    where: { email: "dr.sarah@clinic.com" },
    update: {},
    create: {
      name: "Dr. Sarah Johnson",
      email: "dr.sarah@clinic.com",
      password: doctorPassword,
      role: "DOCTOR",
      clinicName: "Bright Smile Dental",
      phone: "+1987654321",
    },
  });

  const doctor2 = await prisma.user.upsert({
    where: { email: "dr.ahmed@clinic.com" },
    update: {},
    create: {
      name: "Dr. Ahmed Khan",
      email: "dr.ahmed@clinic.com",
      password: doctorPassword,
      role: "DOCTOR",
      clinicName: "City Dental Clinic",
      phone: "+1555666777",
    },
  });
  console.log("✅ Doctor users created:", doctor1.email, doctor2.email);

  // Sample shipments
  const shipments = [
    {
      trackingNumber: "DHL1234567890",
      patientId: "PAT-001",
      orderNumber: "ORD-2024-001",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-01"),
      estimatedDelivery: new Date("2024-11-08"),
      actualDelivery: new Date("2024-11-07"),
      status: "DELIVERED" as ShipmentStatus,
      recipientPhone: "+1111222333",
      recipientEmail: "patient1@email.com",
    },
    {
      trackingNumber: "DHL2345678901",
      patientId: "PAT-002",
      orderNumber: "ORD-2024-002",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-05"),
      estimatedDelivery: new Date("2024-11-12"),
      status: "IN_TRANSIT" as ShipmentStatus,
      recipientPhone: "+1222333444",
      recipientEmail: "patient2@email.com",
    },
    {
      trackingNumber: "DHL3456789012",
      patientId: "PAT-003",
      orderNumber: "ORD-2024-003",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-10"),
      estimatedDelivery: new Date("2024-11-17"),
      status: "OUT_FOR_DELIVERY" as ShipmentStatus,
      recipientEmail: "patient3@email.com",
    },
    {
      trackingNumber: "DHL4567890123",
      patientId: "PAT-004",
      orderNumber: "ORD-2024-004",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-12"),
      estimatedDelivery: new Date("2024-11-19"),
      status: "HANDED_OVER_TO_CARRIER" as ShipmentStatus,
      recipientPhone: "+1444555666",
    },
    {
      trackingNumber: "DHL5678901234",
      patientId: "PAT-005",
      orderNumber: "ORD-2024-005",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-14"),
      estimatedDelivery: new Date("2024-11-21"),
      status: "SHIPMENT_CREATED" as ShipmentStatus,
      recipientEmail: "patient5@email.com",
    },
    {
      trackingNumber: "DHL6789012345",
      patientId: "PAT-006",
      orderNumber: "ORD-2024-006",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-10-20"),
      estimatedDelivery: new Date("2024-10-27"),
      actualDelivery: new Date("2024-10-26"),
      status: "DELIVERED" as ShipmentStatus,
      recipientEmail: "patient6@email.com",
      recipientPhone: "+1555666777",
    },
    {
      trackingNumber: "DHL7890123456",
      patientId: "PAT-007",
      orderNumber: "ORD-2024-007",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-08"),
      estimatedDelivery: new Date("2024-11-15"),
      status: "DELIVERY_EXCEPTION" as ShipmentStatus,
      notes: "Incorrect address provided",
      recipientPhone: "+1666777888",
    },
    {
      trackingNumber: "DHL8901234567",
      patientId: "PAT-008",
      orderNumber: "ORD-2024-008",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-15"),
      estimatedDelivery: new Date("2024-11-22"),
      status: "IN_TRANSIT" as ShipmentStatus,
      recipientEmail: "patient8@email.com",
    },
    {
      trackingNumber: "DHL9012345678",
      patientId: "PAT-009",
      orderNumber: "ORD-2024-009",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-10-25"),
      estimatedDelivery: new Date("2024-11-01"),
      actualDelivery: new Date("2024-10-31"),
      status: "DELIVERED" as ShipmentStatus,
      recipientEmail: "patient9@email.com",
      recipientPhone: "+1888999000",
    },
    {
      trackingNumber: "DHL0123456789",
      patientId: "PAT-010",
      orderNumber: "ORD-2024-010",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-16"),
      estimatedDelivery: new Date("2024-11-23"),
      status: "SHIPMENT_CREATED" as ShipmentStatus,
    },
    {
      trackingNumber: "DHL1112223334",
      patientId: "PAT-011",
      orderNumber: "ORD-2024-011",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-09"),
      estimatedDelivery: new Date("2024-11-16"),
      status: "FAILED_ATTEMPT" as ShipmentStatus,
      notes: "Recipient not available",
      recipientPhone: "+1999000111",
    },
    {
      trackingNumber: "DHL4445556667",
      patientId: "PAT-012",
      orderNumber: "ORD-2024-012",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-11"),
      estimatedDelivery: new Date("2024-11-18"),
      actualDelivery: new Date("2024-11-17"),
      status: "DELIVERED" as ShipmentStatus,
      recipientEmail: "patient12@email.com",
    },
    {
      trackingNumber: "DHL7778889990",
      patientId: "PAT-013",
      orderNumber: "ORD-2024-013",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-13"),
      estimatedDelivery: new Date("2024-11-20"),
      status: "IN_TRANSIT" as ShipmentStatus,
      recipientEmail: "patient13@email.com",
      recipientPhone: "+1333444555",
    },
    {
      trackingNumber: "DHL1011121314",
      patientId: "PAT-014",
      orderNumber: "ORD-2024-014",
      doctorId: doctor1.id,
      doctorName: "Dr. Sarah Johnson",
      clinicName: "Bright Smile Dental",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-07"),
      estimatedDelivery: new Date("2024-11-14"),
      status: "OUT_FOR_DELIVERY" as ShipmentStatus,
      recipientEmail: "patient14@email.com",
    },
    {
      trackingNumber: "DHL1516171819",
      patientId: "PAT-015",
      orderNumber: "ORD-2024-015",
      doctorId: doctor2.id,
      doctorName: "Dr. Ahmed Khan",
      clinicName: "City Dental Clinic",
      carrierName: "DHL",
      shipmentDate: new Date("2024-11-17"),
      estimatedDelivery: new Date("2024-11-24"),
      status: "HANDED_OVER_TO_CARRIER" as ShipmentStatus,
      recipientPhone: "+1444555666",
      recipientEmail: "patient15@email.com",
    },
  ];

  for (const shipmentData of shipments) {
    const shipment = await prisma.shipment.upsert({
      where: { trackingNumber: shipmentData.trackingNumber },
      update: {},
      create: shipmentData,
    });

    // Create status history entries
    await prisma.statusHistory.create({
      data: {
        shipmentId: shipment.id,
        status: "SHIPMENT_CREATED",
        description: "Shipment created",
        timestamp: shipmentData.shipmentDate,
      },
    });

    if (
      shipmentData.status !== "SHIPMENT_CREATED"
    ) {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "HANDED_OVER_TO_CARRIER",
          description: "Handed over to DHL",
          location: "Sorting Facility",
          timestamp: new Date(
            shipmentData.shipmentDate.getTime() + 24 * 60 * 60 * 1000
          ),
        },
      });
    }

    if (
      ["IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "DELIVERY_EXCEPTION", "FAILED_ATTEMPT"].includes(
        shipmentData.status
      )
    ) {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "IN_TRANSIT",
          description: "Package in transit",
          location: "Distribution Center",
          timestamp: new Date(
            shipmentData.shipmentDate.getTime() + 2 * 24 * 60 * 60 * 1000
          ),
        },
      });
    }

    if (
      ["OUT_FOR_DELIVERY", "DELIVERED"].includes(shipmentData.status)
    ) {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "OUT_FOR_DELIVERY",
          description: "Out for delivery",
          location: "Local Hub",
          timestamp: new Date(
            shipmentData.shipmentDate.getTime() + 5 * 24 * 60 * 60 * 1000
          ),
        },
      });
    }

    if (shipmentData.status === "DELIVERED") {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "DELIVERED",
          description: "Package delivered",
          location: "Recipient Address",
          timestamp:
            shipmentData.actualDelivery ||
            new Date(
              shipmentData.shipmentDate.getTime() + 6 * 24 * 60 * 60 * 1000
            ),
        },
      });
    }

    if (shipmentData.status === "DELIVERY_EXCEPTION") {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "DELIVERY_EXCEPTION",
          description: shipmentData.notes || "Delivery exception",
          location: "Local Hub",
          timestamp: new Date(
            shipmentData.shipmentDate.getTime() + 4 * 24 * 60 * 60 * 1000
          ),
        },
      });
    }

    if (shipmentData.status === "FAILED_ATTEMPT") {
      await prisma.statusHistory.create({
        data: {
          shipmentId: shipment.id,
          status: "FAILED_ATTEMPT",
          description: shipmentData.notes || "Failed delivery attempt",
          location: "Recipient Address",
          timestamp: new Date(
            shipmentData.shipmentDate.getTime() + 5 * 24 * 60 * 60 * 1000
          ),
        },
      });
    }
  }

  console.log(`✅ ${shipments.length} shipments created with status history`);

  // Create some activity logs
  await prisma.activityLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "SEED_DATABASE",
        details: "Database seeded with initial data",
      },
      {
        userId: admin.id,
        action: "UPLOAD_SHIPMENTS",
        details: `Uploaded ${shipments.length} shipments`,
      },
    ],
  });

  console.log("✅ Activity logs created");
  console.log("\n🎉 Database seeding complete!");
  console.log("\n📋 Login credentials:");
  console.log("   Admin:  admin@invisalign.com / Admin123!");
  console.log("   Doctor: dr.sarah@clinic.com / Doctor123!");
  console.log("   Doctor: dr.ahmed@clinic.com / Doctor123!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
