"use client";

import type { Household } from "@/lib/types";
import { householdFamilyName } from "@/lib/household";

const COLUMNS = ["Address", "Family Name", "Person Name", "Email", "Cell", "Household Phone", "Notes"] as const;

type ExportRow = string[];

function buildRows(households: Household[]): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const h of households) {
    const family = householdFamilyName(h);
    if (h.people.length === 0) {
      rows.push([h.address, family, "", "", "", h.phone, h.notes]);
    } else {
      for (const p of h.people) {
        rows.push([h.address, family, p.name, p.email, p.cell, h.phone, h.notes]);
      }
    }
  }
  return rows;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportToCsv(households: Household[]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = COLUMNS.map(escape).join(",");
  const lines = buildRows(households).map((row) => row.map(escape).join(","));
  const csv = [header, ...lines].join("\r\n");
  triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "directory.csv");
}

export async function exportToDocx(households: Household[]) {
  const { Document, Paragraph, Table, TableRow, TableCell, TextRun, HeadingLevel, Packer, WidthType, ShadingType, PageOrientation } = await import("docx");

  const rows = buildRows(households);

  // Landscape US Letter: 15840 × 12240 DXA (docx-js swaps w/h for landscape)
  // Margins 720 DXA each side → usable width = 15840 - 1440 = 14400 DXA
  const COL_WIDTHS = [2200, 1700, 1700, 2900, 1600, 1600, 2700];
  const TOTAL_WIDTH = COL_WIDTHS.reduce((a, b) => a + b, 0);

  function makeCell(text: string, isHeader: boolean, colIndex: number) {
    return new TableCell({
      width: { size: COL_WIDTHS[colIndex], type: WidthType.DXA },
      ...(isHeader
        ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: "2563EB" } }
        : {}),
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text,
              bold: isHeader,
              color: isHeader ? "FFFFFF" : "000000",
              size: isHeader ? 20 : 18,
            }),
          ],
        }),
      ],
    });
  }

  const headerRow = new TableRow({
    tableHeader: true,
    children: COLUMNS.map((col, i) => makeCell(col, true, i)),
  });

  const dataRows = rows.map(
    (row) => new TableRow({ children: row.map((cell, i) => makeCell(cell, false, i)) })
  );

  const table = new Table({
    width: { size: TOTAL_WIDTH, type: WidthType.DXA },
    columnWidths: COL_WIDTHS,
    rows: [headerRow, ...dataRows],
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children: [
          new Paragraph({
            text: "Neighborhood Directory",
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 200 },
          }),
          table,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, "directory.docx");
}

export async function exportToPdf(households: Household[]) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(16);
  doc.text("Neighborhood Directory", 14, 16);

  autoTable(doc, {
    startY: 22,
    head: [COLUMNS as unknown as string[]],
    body: buildRows(households),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 40 }, // Address
      1: { cellWidth: 28 }, // Family Name
      2: { cellWidth: 28 }, // Person Name
      3: { cellWidth: 46 }, // Email
      4: { cellWidth: 26 }, // Cell
      5: { cellWidth: 26 }, // Household Phone
      6: { cellWidth: "auto" }, // Notes
    },
    alternateRowStyles: { fillColor: [243, 244, 246] },
  });

  doc.save("directory.pdf");
}
