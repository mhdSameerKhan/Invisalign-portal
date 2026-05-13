"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ShipmentChart } from "@/components/dashboard/ShipmentChart";
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Package,
  CheckCircle2,
  Truck,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface ReportsContentProps {
  stats: {
    totalShipments: number;
    delivered: number;
    inTransit: number;
    pending: number;
    exceptions: number;
    deliveredPercentage: number;
    statusBreakdown: { status: string; count: number }[];
  };
}

export function ReportsContent({ stats }: ReportsContentProps) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [status, setStatus] = useState("ALL");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (format: "xlsx" | "csv") => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      if (status && status !== "ALL") params.set("status", status);

      const response = await fetch(`/api/shipments/export?${params.toString()}`);

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `shipments-report-${new Date().toISOString().split("T")[0]}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Report exported successfully");
      } else {
        toast.error("Failed to export report");
      }
    } catch {
      toast.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          Generate and export shipment reports
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="Total"
          value={stats.totalShipments}
          icon={Package}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatsCard
          title="Delivered"
          value={stats.delivered}
          description={`${stats.deliveredPercentage}%`}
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
          title="Exceptions"
          value={stats.exceptions}
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-600"
        />
      </div>

      {/* Chart */}
      <ShipmentChart data={stats.statusBreakdown} />

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Export Report
          </CardTitle>
          <CardDescription>
            Filter and download shipment data as an Excel file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v ?? "ALL")}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="SHIPMENT_CREATED">Created</SelectItem>
                  <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                  <SelectItem value="DELIVERY_EXCEPTION">Exception</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => handleExport("xlsx")}
              disabled={isExporting}
              className="bg-gradient-to-r from-[#00B5C8] to-[#0891b2] text-white"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export to Excel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
