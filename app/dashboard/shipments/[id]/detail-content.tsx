"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Bell,
  Package,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Loader2,
  Truck,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { ShipmentWithRelations } from "@/types";
import type { ShipmentStatus } from "@prisma/client";
import Link from "next/link";

interface ShipmentDetailContentProps {
  shipment: ShipmentWithRelations;
  isAdmin: boolean;
}

const STATUS_OPTIONS: { value: ShipmentStatus; label: string }[] = [
  { value: "SHIPMENT_CREATED", label: "Created" },
  { value: "HANDED_OVER_TO_CARRIER", label: "Handed Over" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "DELIVERY_EXCEPTION", label: "Exception" },
  { value: "FAILED_ATTEMPT", label: "Failed Attempt" },
];

export function ShipmentDetailContent({
  shipment,
  isAdmin,
}: ShipmentDetailContentProps) {
  const router = useRouter();
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<ShipmentStatus>(shipment.status);
  const [statusNote, setStatusNote] = useState("");
  const [statusLocation, setStatusLocation] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusUpdate = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          description: statusNote,
          location: statusLocation,
        }),
      });

      if (response.ok) {
        toast.success("Status updated successfully");
        setStatusDialogOpen(false);
        router.refresh();
      } else {
        toast.error("Failed to update status");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this shipment? This action cannot be undone.")) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/shipments/${shipment.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Shipment deleted");
        router.push("/dashboard/shipments");
      } else {
        toast.error("Failed to delete shipment");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleNotify = async () => {
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/notify`, {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Notification sent successfully");
        router.refresh();
      } else {
        toast.error("Failed to send notification");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/shipments">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              {shipment.orderNumber}
              <ShipmentStatusBadge status={shipment.status} />
            </h1>
            <p className="text-sm text-muted-foreground font-mono">
              {shipment.trackingNumber}
            </p>
          </div>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
              <DialogTrigger
                  render={<Button variant="outline" size="sm" />}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Update Status
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Update Shipment Status</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>New Status</Label>
                    <Select
                      value={newStatus}
                      onValueChange={(v) => v && setNewStatus(v as ShipmentStatus)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Note (optional)</Label>
                    <Input
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="e.g., Package arrived at facility"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Location (optional)</Label>
                    <Input
                      value={statusLocation}
                      onChange={(e) => setStatusLocation(e.target.value)}
                      placeholder="e.g., Distribution Center"
                    />
                  </div>
                  <Button
                    onClick={handleStatusUpdate}
                    disabled={isUpdating}
                    className="w-full bg-gradient-to-r from-[#00B5C8] to-[#0891b2] text-white"
                  >
                    {isUpdating ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Update Status
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" onClick={handleNotify}>
              <Bell className="h-4 w-4 mr-1" />
              Notify
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column - details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                Tracking Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ShipmentTimeline
                currentStatus={shipment.status}
                statusHistory={shipment.statusHistory}
              />
            </CardContent>
          </Card>

          {/* Notification Log */}
          {shipment.notifications && shipment.notifications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Notification Log
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Sent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shipment.notifications.map((notif) => (
                      <TableRow key={notif.id}>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {notif.type.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {notif.recipient}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              notif.status === "sent"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }
                          >
                            {notif.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(notif.sentAt), "MMM d, h:mm a")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column - info cards */}
        <div className="space-y-4">
          {/* Shipment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Shipment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Order #" value={shipment.orderNumber} />
              <InfoRow label="Tracking #" value={shipment.trackingNumber} mono />
              <InfoRow label="Patient ID" value={shipment.patientId} />
              <InfoRow label="Carrier" value={shipment.carrierName} />
              <InfoRow
                label="Ship Date"
                value={format(new Date(shipment.shipmentDate), "MMM d, yyyy")}
                icon={<Calendar className="h-3.5 w-3.5" />}
              />
              {shipment.estimatedDelivery && (
                <InfoRow
                  label="Est. Delivery"
                  value={format(new Date(shipment.estimatedDelivery), "MMM d, yyyy")}
                  icon={<Calendar className="h-3.5 w-3.5" />}
                />
              )}
              {shipment.actualDelivery && (
                <InfoRow
                  label="Actual Delivery"
                  value={format(new Date(shipment.actualDelivery), "MMM d, yyyy")}
                  icon={<Calendar className="h-3.5 w-3.5" />}
                />
              )}
              {shipment.notes && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm">{shipment.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Doctor Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Doctor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <InfoRow label="Name" value={shipment.doctorName} />
              {shipment.clinicName && (
                <InfoRow
                  label="Clinic"
                  value={shipment.clinicName}
                  icon={<MapPin className="h-3.5 w-3.5" />}
                />
              )}
              {shipment.doctor?.email && (
                <InfoRow
                  label="Email"
                  value={shipment.doctor.email}
                  icon={<Mail className="h-3.5 w-3.5" />}
                />
              )}
            </CardContent>
          </Card>

          {/* Recipient Info */}
          {(shipment.recipientEmail || shipment.recipientPhone) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recipient</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {shipment.recipientEmail && (
                  <InfoRow
                    label="Email"
                    value={shipment.recipientEmail}
                    icon={<Mail className="h-3.5 w-3.5" />}
                  />
                )}
                {shipment.recipientPhone && (
                  <InfoRow
                    label="Phone"
                    value={shipment.recipientPhone}
                    icon={<Phone className="h-3.5 w-3.5" />}
                  />
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  icon,
  mono,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <p className="text-xs text-muted-foreground flex items-center gap-1">
        {icon}
        {label}
      </p>
      <p className={`text-sm font-medium text-right ${mono ? "font-mono" : ""}`}>
        {value}
      </p>
    </div>
  );
}
