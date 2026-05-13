import { auth } from "@/lib/auth";
import { getShipmentById } from "@/lib/db/shipments";
import { notFound } from "next/navigation";
import { ShipmentDetailContent } from "./detail-content";

export const metadata = {
  title: "Shipment Detail",
};

export default async function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";
  const shipment = await getShipmentById(id);

  if (!shipment) {
    notFound();
  }

  // Doctor can only view their own shipments
  if (!isAdmin && shipment.doctorId !== session?.user?.id) {
    notFound();
  }

  return (
    <ShipmentDetailContent
      shipment={JSON.parse(JSON.stringify(shipment))}
      isAdmin={isAdmin}
    />
  );
}
