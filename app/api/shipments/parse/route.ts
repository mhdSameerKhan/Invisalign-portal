import { NextRequest, NextResponse } from "next/server";
import { parseCSV, parseExcel } from "@/lib/parse-upload";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "No file provided" },
        { status: 400 }
      );
    }

    const filename = file.name.toLowerCase();
    let result;

    if (filename.endsWith(".csv")) {
      const text = await file.text();
      result = parseCSV(text);
    } else if (
      filename.endsWith(".xlsx") ||
      filename.endsWith(".xls")
    ) {
      const buffer = await file.arrayBuffer();
      result = parseExcel(buffer);
    } else {
      return NextResponse.json(
        { message: "Unsupported file format. Please upload CSV or Excel files." },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json(
      { message: "Failed to parse file" },
      { status: 500 }
    );
  }
}
