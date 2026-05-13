"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import {
  Search,
  Truck,
  Package,
  Calendar,
  User,
  Loader2,
  PackageX,
} from "lucide-react";
import { format } from "date-fns";
import type { ShipmentWithRelations } from "@/types";
import type { ShipmentStatus } from "@prisma/client";
import Link from "next/link";
import { Suspense } from "react";

function TrackingFormInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchType, setSearchType] = useState<"tracking" | "order" | "patient">(
    "tracking"
  );
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<ShipmentWithRelations | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setNotFound(false);
    setResult(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/track?query=${encodeURIComponent(query.trim())}&type=${searchType}`
      );

      if (response.ok) {
        const data = await response.json();
        if (data.shipment) {
          setResult(data.shipment);
        } else {
          setNotFound(true);
        }
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setIsSearching(false);
    }
  };

  // Mask patient ID for privacy
  const maskPatientId = (id: string) => {
    if (id.length <= 4) return "****";
    return id.slice(0, 2) + "***" + id.slice(-2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdfa] via-white to-[#ecfeff]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#00B5C8] to-[#0891b2] text-white">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <Link href="/track" className="inline-flex items-center gap-2 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Truck className="h-6 w-6" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Track Your Shipment</h1>
          <p className="text-white/80">
            Enter your tracking number, order number, or patient ID
          </p>

          {/* Search Tabs */}
          <div className="mt-8 max-w-xl mx-auto">
            <Tabs
              value={searchType}
              onValueChange={(v) =>
                setSearchType(v as "tracking" | "order" | "patient")
              }
              className="mb-4"
            >
              <TabsList className="bg-white/15 backdrop-blur-sm border-0">
                <TabsTrigger
                  value="tracking"
                  className="text-white/70 data-[state=active]:text-white data-[state=active]:bg-white/20"
                >
                  Tracking #
                </TabsTrigger>
                <TabsTrigger
                  value="order"
                  className="text-white/70 data-[state=active]:text-white data-[state=active]:bg-white/20"
                >
                  Order #
                </TabsTrigger>
                <TabsTrigger
                  value="patient"
                  className="text-white/70 data-[state=active]:text-white data-[state=active]:bg-white/20"
                >
                  Patient ID
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder={
                    searchType === "tracking"
                      ? "e.g., DHL1234567890"
                      : searchType === "order"
                      ? "e.g., ORD-2024-001"
                      : "e.g., PAT-001"
                  }
                  className="pl-12 h-12 text-lg bg-white text-gray-900 border-0 shadow-lg"
                  disabled={isSearching}
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={isSearching || !query.trim()}
                className="h-12 px-8 bg-[#0F172A] hover:bg-[#1e293b] text-white shadow-lg"
              >
                {isSearching ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Track"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Not found */}
        {notFound && hasSearched && (
          <Card className="text-center py-12 animate-in fade-in">
            <CardContent className="flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <PackageX className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No Shipment Found</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  We couldn&apos;t find a shipment matching your search. Please
                  check your {searchType === "tracking" ? "tracking number" : searchType === "order" ? "order number" : "patient ID"} and try again.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Shipment Result */}
        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Status Card */}
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-[#00B5C8]/10 to-[#0891b2]/10 p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Current Status
                    </p>
                    <div className="mt-1">
                      <ShipmentStatusBadge
                        status={result.status as ShipmentStatus}
                        className="text-base px-4 py-1"
                      />
                    </div>
                  </div>
                  {result.estimatedDelivery && (
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Estimated Delivery
                      </p>
                      <p className="text-lg font-bold text-[#0F172A]">
                        {format(
                          new Date(result.estimatedDelivery),
                          "MMMM d, yyyy"
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <InfoItem
                    icon={<Package className="h-4 w-4" />}
                    label="Order #"
                    value={result.orderNumber}
                  />
                  <InfoItem
                    icon={<Truck className="h-4 w-4" />}
                    label="Tracking #"
                    value={result.trackingNumber}
                  />
                  <InfoItem
                    icon={<User className="h-4 w-4" />}
                    label="Doctor"
                    value={result.doctorName}
                  />
                  <InfoItem
                    icon={<User className="h-4 w-4" />}
                    label="Patient"
                    value={maskPatientId(result.patientId)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tracking History</CardTitle>
              </CardHeader>
              <CardContent>
                <ShipmentTimeline
                  currentStatus={result.status as ShipmentStatus}
                  statusHistory={result.statusHistory}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Initial state */}
        {!hasSearched && (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg mb-8">
              Enter your details above to track your shipment
            </p>

            <div className="max-w-md mx-auto text-left rounded-lg bg-muted/50 p-4 animate-in fade-in slide-in-from-bottom-4">
              <p className="text-sm text-center mb-3 font-medium text-foreground">
                Demo Tracking Details
              </p>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-semibold block text-primary mb-1">Tracking Numbers:</span>
                  <p className="select-all cursor-pointer hover:text-foreground">DHL1234567890</p>
                  <p className="select-all cursor-pointer hover:text-foreground mt-1">DHL2345678901</p>
                </div>
                <div>
                  <span className="font-semibold block text-primary mb-1">Order IDs:</span>
                  <p className="select-all cursor-pointer hover:text-foreground">ORD-2024-001</p>
                  <p className="select-all cursor-pointer hover:text-foreground mt-1">ORD-2024-002</p>
                </div>
                <div className="col-span-2 text-center mt-2 border-t pt-3 border-border/50">
                  <span className="font-semibold text-primary mr-2">Patient IDs:</span>
                  <span className="select-all cursor-pointer hover:text-foreground">PAT-001</span>
                  <span className="mx-2 text-muted-foreground/30">|</span>
                  <span className="select-all cursor-pointer hover:text-foreground">PAT-002</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center py-6 text-xs text-muted-foreground">
        <Link
          href="/login"
          className="hover:text-primary transition-colors"
        >
          Staff Login
        </Link>
        <span className="mx-2">•</span>
        Invisalign Tracking Portal
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
        {icon}
        {label}
      </p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

export function PublicTrackingContent() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-[#f0fdfa] via-white to-[#ecfeff]" />}>
      <TrackingFormInner />
    </Suspense>
  );
}
