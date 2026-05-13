"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Download,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { ParsedUploadResult } from "@/types";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<ParsedUploadResult | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsParsing(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/shipments/parse", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        setParseResult(result);
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to parse file");
      }
    } catch {
      toast.error("Failed to parse file");
    } finally {
      setIsParsing(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!parseResult || parseResult.validRows.length === 0) return;

    setIsUploading(true);
    try {
      const response = await fetch("/api/shipments/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shipments: parseResult.validRows }),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(
          `${result.count} shipment(s) uploaded successfully`
        );
        router.push("/dashboard/shipments");
      } else {
        const error = await response.json();
        toast.error(error.message || "Upload failed");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    window.open("/api/shipments/template", "_blank");
  };

  const resetUpload = () => {
    setFile(null);
    setParseResult(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Shipments</h1>
        <p className="text-muted-foreground">
          Import shipment data from CSV or Excel files
        </p>
      </div>

      {/* Download template */}
      <Card>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Need a template?</p>
              <p className="text-xs text-muted-foreground">
                Download our CSV template with the required columns
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
            <Download className="h-4 w-4 mr-1" />
            Download Template
          </Button>
        </CardContent>
      </Card>

      {/* Dropzone */}
      {!parseResult && (
        <Card>
          <CardContent className="p-6">
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
                transition-all duration-200
                ${
                  isDragActive
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-gray-200 hover:border-primary/50 hover:bg-primary/5"
                }
                ${isParsing ? "pointer-events-none opacity-60" : ""}
              `}
            >
              <input {...getInputProps()} />
              {isParsing ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                  <p className="text-lg font-medium">Parsing file...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">
                      {isDragActive
                        ? "Drop your file here"
                        : "Drag & drop your file here"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      or click to browse • Supports CSV, XLSX, XLS
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Parse Results */}
      {parseResult && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{parseResult.totalRows}</p>
                  <p className="text-xs text-muted-foreground">Total Rows</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {parseResult.validRows.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Valid Rows</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {parseResult.errorRows.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Errors</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Error Rows */}
          {parseResult.errorRows.length > 0 && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-lg text-red-600 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Rows with Errors
                </CardTitle>
                <CardDescription>
                  These rows will be skipped during upload
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Row</TableHead>
                      <TableHead>Errors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parseResult.errorRows.slice(0, 10).map((row) => (
                      <TableRow key={row.row} className="bg-red-50/50">
                        <TableCell className="font-medium">
                          #{row.row}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {row.errors.map((err, i) => (
                              <p key={i} className="text-xs text-red-600">
                                {err}
                              </p>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {parseResult.errorRows.length > 10 && (
                  <p className="p-3 text-xs text-muted-foreground text-center">
                    ...and {parseResult.errorRows.length - 10} more
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Valid Rows Preview */}
          {parseResult.validRows.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-green-600 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Valid Rows Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tracking #</TableHead>
                      <TableHead>Patient ID</TableHead>
                      <TableHead>Order #</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parseResult.validRows.slice(0, 10).map((row, i) => (
                      <TableRow key={i} className="bg-green-50/30">
                        <TableCell className="font-mono text-sm">
                          {row.trackingNumber}
                        </TableCell>
                        <TableCell>{row.patientId}</TableCell>
                        <TableCell>{row.orderNumber}</TableCell>
                        <TableCell>{row.doctorName}</TableCell>
                        <TableCell className="text-sm">
                          {row.shipmentDate}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {row.status || "Created"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {parseResult.validRows.length > 10 && (
                  <p className="p-3 text-xs text-muted-foreground text-center">
                    Showing 10 of {parseResult.validRows.length} valid rows
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={resetUpload}>
              Upload Different File
            </Button>
            <Button
              onClick={handleUpload}
              disabled={isUploading || parseResult.validRows.length === 0}
              className="bg-gradient-to-r from-[#00B5C8] to-[#0891b2] text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload {parseResult.validRows.length} Shipment(s)
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
