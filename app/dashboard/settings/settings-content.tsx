"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Bell,
  Database,
  Info,
  Mail,
  MessageSquare,
  Package,
  Shield,
  Truck,
  Users,
} from "lucide-react";
import { format } from "date-fns";

interface SettingsContentProps {
  isAdmin: boolean;
  systemInfo: {
    totalShipments: number;
    totalUsers: number;
    lastDHLSync: string | null;
  };
}

export function SettingsContent({
  isAdmin,
  systemInfo,
}: SettingsContentProps) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          System configuration and information
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={<Package className="h-4 w-4" />}
              label="Total Shipments"
              value={systemInfo.totalShipments.toString()}
            />
            <InfoRow
              icon={<Users className="h-4 w-4" />}
              label="Total Users"
              value={systemInfo.totalUsers.toString()}
            />
            <InfoRow
              icon={<Truck className="h-4 w-4" />}
              label="Last DHL Sync"
              value={
                systemInfo.lastDHLSync
                  ? format(new Date(systemInfo.lastDHLSync), "MMM d, yyyy h:mm a")
                  : "Never"
              }
            />
            <InfoRow
              icon={<Database className="h-4 w-4" />}
              label="Database"
              value="PostgreSQL (Supabase)"
            />
            <InfoRow
              icon={<Shield className="h-4 w-4" />}
              label="Version"
              value="1.0.0"
            />
          </CardContent>
        </Card>

        {/* Notification Config */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notification Configuration
            </CardTitle>
            <CardDescription>
              Notifications are triggered on status changes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Email Notifications</span>
              </div>
              <Badge variant="secondary" className="bg-gray-100 text-gray-500">Inactive</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">SMS Notifications</span>
              </div>
              <Badge variant="secondary" className="bg-gray-100 text-gray-500">Inactive</Badge>
            </div>
            <Separator />
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium">Auto-notify on:</p>
              <p>• Handed Over to Carrier → Doctor</p>
              <p>• Out for Delivery → Doctor + Patient</p>
              <p>• Delivered → Doctor + Patient</p>
              <p>• Delivery Exception → Admin + Doctor</p>
            </div>
          </CardContent>
        </Card>

        {/* DHL Config */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                DHL Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <InfoRow
                icon={<Shield className="h-4 w-4" />}
                label="API Key"
                value={
                  process.env.DHL_API_KEY
                    ? "••••••••" + process.env.DHL_API_KEY.slice(-4)
                    : "Not configured"
                }
              />
              <InfoRow
                icon={<Database className="h-4 w-4" />}
                label="API URL"
                value="api.dhl.com/track/shipments"
              />
              <InfoRow
                icon={<Info className="h-4 w-4" />}
                label="Sync Schedule"
                value="Every 2 hours"
              />
            </CardContent>
          </Card>
        )}

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              Passwords hashed with bcrypt (12 rounds)
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              Role-based access control (RBAC)
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              JWT session tokens
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              API route protection
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              Input validation with Zod
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-700 text-[10px]">✓</Badge>
              Activity audit logging
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
