"use client";

import { useState } from "react";
import { Download, FileText, FileSpreadsheet, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/data-context";
import { exportToCsv, exportToDocx, exportToPdf } from "@/lib/export";

export function ExportButton() {
  const { households, isLoadingHouseholds } = useData();
  const [loading, setLoading] = useState(false);

  async function handle(format: "csv" | "docx" | "pdf") {
    setLoading(true);
    try {
      if (format === "csv") {
        await exportToCsv(households);
      } else if (format === "docx") {
        await exportToDocx(households);
      } else {
        await exportToPdf(households);
      }
    } catch (err) {
      console.error("Export failed", err);
      alert("Export failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-11 gap-2 shrink-0"
          disabled={isLoadingHouseholds || loading}
        >
          <Download className="w-4 h-4" />
          {loading ? "Exporting…" : "Export"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handle("csv")}>
          <FileSpreadsheet className="w-4 h-4 mr-2 text-green-600" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handle("docx")}>
          <FileText className="w-4 h-4 mr-2 text-blue-600" />
          Export as Word (.docx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handle("pdf")}>
          <File className="w-4 h-4 mr-2 text-red-600" />
          Export as PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
