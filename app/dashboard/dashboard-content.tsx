"use client";

import { StatsCard } from "@/components/dashboard/StatsCard";
import { ShipmentChart } from "@/components/dashboard/ShipmentChart";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Package,
  CheckCircle2,
  Truck,
  Clock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import type { ShipmentStatus } from "@prisma/client";

interface DashboardContentProps {
  stats: {
    totalShipments: number;
    delivered: number;
    inTransit: number;
    pending: number;
    exceptions: number;
    deliveredPercentage: number;
    statusBreakdown: { status: string; count: number }[];
  };
  recentShipments: {
    id: string;
    trackingNumber: string;
    orderNumber: string;
    patientId: string;
    doctorName: string;
    status: ShipmentStatus;
    shipmentDate: string;
    estimatedDelivery: string | null;
  }[];
  isAdmin: boolean;
  userName: string;
}

export function DashboardContent({
  stats,
  recentShipments,
  isAdmin,
  userName,
}: DashboardContentProps) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {userName.split(" ")[0]} 👋
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your shipment activity
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatsCard
          title="Total Shipments"
          value={stats.totalShipments}
          icon={Package}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatsCard
          title="Delivered"
          value={stats.delivered}
          description={`${stats.deliveredPercentage}% of total`}
          icon={CheckCircle2}
          iconClassName="bg-green-100 text-green-600"
        />
        <StatsCard
          title="In Transit"
          value={stats.inTransit}
          icon={Truck}
          iconClassName="bg-amber-100 text-amber-600"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          iconClassName="bg-blue-100 text-blue-600"
        />
        <StatsCard
          title="Exceptions"
          value={stats.exceptions}
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-600"
        />
      </div>

      {/* Chart and Recent Shipments */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chart */}
        <ShipmentChart data={stats.statusBreakdown} />

        {/* Recent Shipments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Shipments</CardTitle>
            <Link href="/dashboard/shipments">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentShipments.slice(0, 7).map((shipment) => (
                  <TableRow key={shipment.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/dashboard/shipments/${shipment.id}`}
                        className="hover:text-primary transition-colors"
                      >
                        {shipment.orderNumber}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {shipment.patientId}
                    </TableCell>
                    <TableCell>
                      <ShipmentStatusBadge status={shipment.status} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {format(new Date(shipment.shipmentDate), "MMM d, yyyy")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
