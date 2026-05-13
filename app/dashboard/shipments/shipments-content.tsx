"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import {
  Search,
  Filter,
  Eye,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { ShipmentStatus } from "@prisma/client";
import type { ShipmentFilters } from "@/types";

interface ShipmentListContentProps {
  shipments: {
    id: string;
    trackingNumber: string;
    orderNumber: string;
    patientId: string;
    doctorName: string;
    clinicName: string | null;
    carrierName: string;
    status: ShipmentStatus;
    shipmentDate: string;
    estimatedDelivery: string | null;
  }[];
  total: number;
  page: number;
  totalPages: number;
  doctors: { id: string; name: string | null; clinicName: string | null }[];
  isAdmin: boolean;
  filters: ShipmentFilters;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "SHIPMENT_CREATED", label: "Created" },
  { value: "HANDED_OVER_TO_CARRIER", label: "Handed Over" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "DELIVERY_EXCEPTION", label: "Exception" },
  { value: "FAILED_ATTEMPT", label: "Failed" },
];

export function ShipmentListContent({
  shipments,
  total,
  page,
  totalPages,
  doctors,
  isAdmin,
  filters,
}: ShipmentListContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(filters.search || "");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const updateFilters = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value && value !== "ALL") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    // Reset to page 1 on filter change (unless changing page)
    if (!updates.page) {
      params.delete("page");
    }
    router.push(`/dashboard/shipments?${params.toString()}`);
  };

  const handleSearch = () => {
    updateFilters({ search });
  };

  const clearFilters = () => {
    router.push("/dashboard/shipments");
    setSearch("");
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (selectedIds.size === shipments.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(shipments.map((s) => s.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} shipment(s)?`)) return;

    try {
      const response = await fetch("/api/shipments/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      if (response.ok) {
        toast.success(`${selectedIds.size} shipment(s) deleted`);
        setSelectedIds(new Set());
        router.refresh();
      } else {
        toast.error("Failed to delete shipments");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams(searchParams.toString());
      if (selectedIds.size > 0) {
        params.set("ids", Array.from(selectedIds).join(","));
      }
      
      const response = await fetch(`/api/shipments/export?${params.toString()}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `shipments-report-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Report exported successfully");
      } else {
        toast.error("Failed to export report");
      }
    } catch {
      toast.error("An error occurred during export");
    }
  };

  const hasActiveFilters =
    filters.status || filters.dateFrom || filters.dateTo || filters.doctorId || filters.search;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shipments</h1>
          <p className="text-muted-foreground text-sm">
            {total} total shipment{total !== 1 ? "s" : ""}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking #, order #, patient ID, doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-9"
              />
            </div>
            <Select
              value={filters.status || "ALL"}
              onValueChange={(value) => updateFilters({ status: value ?? "ALL" })}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isAdmin && doctors.length > 0 && (
              <Select
                value={filters.doctorId || "ALL"}
                onValueChange={(value) => updateFilters({ doctorId: value ?? "ALL" })}
              >
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Doctor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Doctors</SelectItem>
                  {doctors.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      {doc.name || doc.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button variant="outline" size="icon" onClick={handleSearch}>
              <Filter className="h-4 w-4" />
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {isAdmin && selectedIds.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg animate-in fade-in">
          <span className="text-sm font-medium">
            {selectedIds.size} selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleBulkDelete}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Delete
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5 mr-1" />
            Export Selected
          </Button>
        </div>
      )}

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {isAdmin && (
                  <TableHead className="w-10">
                    <Checkbox
                      checked={selectedIds.size === shipments.length && shipments.length > 0}
                      onCheckedChange={toggleAll}
                    />
                  </TableHead>
                )}
                <TableHead>Order #</TableHead>
                <TableHead>Tracking #</TableHead>
                <TableHead className="hidden md:table-cell">Patient</TableHead>
                <TableHead className="hidden lg:table-cell">Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Ship Date</TableHead>
                <TableHead className="hidden lg:table-cell">Est. Delivery</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shipments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={isAdmin ? 9 : 8}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No shipments found
                  </TableCell>
                </TableRow>
              ) : (
                shipments.map((shipment) => (
                  <TableRow key={shipment.id} className="group">
                    {isAdmin && (
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.has(shipment.id)}
                          onCheckedChange={() => toggleSelect(shipment.id)}
                        />
                      </TableCell>
                    )}
                    <TableCell className="font-medium">
                      {shipment.orderNumber}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {shipment.trackingNumber}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {shipment.patientId}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {shipment.doctorName}
                    </TableCell>
                    <TableCell>
                      <ShipmentStatusBadge status={shipment.status} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {format(new Date(shipment.shipmentDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {shipment.estimatedDelivery
                        ? format(
                            new Date(shipment.estimatedDelivery),
                            "MMM d, yyyy"
                          )
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/shipments/${shipment.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => updateFilters({ page: String(page - 1) })}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => updateFilters({ page: String(page + 1) })}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
