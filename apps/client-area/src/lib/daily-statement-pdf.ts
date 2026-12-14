import type { DailyStatementReport } from "@/types/daily-statement";

/**
 * Builds the downloadable Daily Statement PDF in the classic "Account Statement
 * / Confirmation of Transactions" layout (A4 portrait, serif, boxed tables).
 *
 * Browser-only: jsPDF is imported lazily so it stays out of the main bundle.
 * Nothing is invented — a value the API did not send is left blank.
 */

export type DailyStatementPdfIdentity = {
  /** Customer name; blank in the PDF when unknown. */
  name?: string | null;
  /** Home address; blank in the PDF when unknown. */
  address?: string | null;
};

type Pdf = InstanceType<Awaited<typeof import("jspdf")>["jsPDF"]>;
type Rgb = [number, number, number];
type Align = "left" | "center" | "right";

const MARGIN_X = 8;
const CONTENT_W = 194;
const PAGE_BOTTOM = 280;
const ROW_H = 5.2;
const RED: Rgb = [200, 30, 30];
const BLACK: Rgb = [0, 0, 0];

/** id-ID grouping: 3.616,65 / 528,5400. */
function formatNumber(value: number, digits: number) {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

type Cell = { text: string; red: boolean };

const BLANK: Cell = { text: "", red: false };

/** Negative amounts print as (1.234,0000) in red, as on the legacy statement. */
function amount(value: number | null, digits = 4): Cell {
  if (value === null) {
    return BLANK;
  }

  return value < 0
    ? { text: `(${formatNumber(Math.abs(value), digits)})`, red: true }
    : { text: formatNumber(value, digits), red: false };
}

/** "2026-12-08" / "2026-12-08 05:45:44" → "08/12/26". */
function shortDate(value: string | null): string {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);

  return match ? `${match[3]}/${match[2]}/${match[1].slice(2)}` : "";
}

function negated(value: number | null): number | null {
  return value === null ? null : value === 0 ? 0 : -value;
}

function setText(pdf: Pdf, color: Rgb) {
  pdf.setTextColor(color[0], color[1], color[2]);
}

function drawCell(
  pdf: Pdf,
  cell: Cell | string,
  x: number,
  y: number,
  w: number,
  align: Align,
) {
  const { text, red } =
    typeof cell === "string" ? { text: cell, red: false } : cell;

  if (!text) {
    return;
  }

  setText(pdf, red ? RED : BLACK);

  const anchor =
    align === "left" ? x + 1.5 : align === "right" ? x + w - 1.5 : x + w / 2;
  pdf.text(text, anchor, y, { align });
  setText(pdf, BLACK);
}

/** Draws the outer box and the vertical dividers for a block of rows. */
function drawGrid(
  pdf: Pdf,
  x: number,
  y: number,
  widths: number[],
  height: number,
) {
  pdf.rect(
    x,
    y,
    widths.reduce((sum, w) => sum + w, 0),
    height,
  );

  let cursor = x;

  for (const w of widths.slice(0, -1)) {
    cursor += w;
    pdf.line(cursor, y, cursor, y + height);
  }
}

/** Left edge of every column, plus the right edge of the last one. */
function columnEdges(widths: number[]): number[] {
  return widths.reduce<number[]>(
    (edges, w, index) => {
      edges.push((edges[index] ?? MARGIN_X) + w);
      return edges;
    },
    [MARGIN_X],
  );
}

function ensureSpace(pdf: Pdf, y: number, needed: number): number {
  if (y + needed <= PAGE_BOTTOM) {
    return y;
  }

  pdf.addPage();

  return 15;
}

function sectionTitle(pdf: Pdf, title: string, y: number): number {
  pdf.setFont("times", "normal");
  pdf.setFontSize(10);
  pdf.text(title, 105, y, { align: "center" });

  return y + 3;
}

export async function createDailyStatementPdf(
  report: DailyStatementReport,
  identity: DailyStatementPdfIdentity = {},
): Promise<Pdf> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ format: "a4", unit: "mm", orientation: "portrait" });

  pdf.setLineWidth(0.2);
  pdf.setDrawColor(0, 0, 0);
  setText(pdf, BLACK);

  // Title and identity block
  pdf.setFont("times", "normal");
  pdf.setFontSize(18);
  pdf.text("PT. SOLID GOLD BERJANGKA", 105, 20, { align: "center" });

  pdf.setFontSize(10);

  const leftRows: Array<[string, string]> = [
    ["NAME", identity.name ?? ""],
    ["ADDRESS", identity.address ?? ""],
  ];
  const rightRows: Array<[string, string]> = [
    ["ACCOUNT NO.", report.accountId],
    ["AE CODE", report.aeCode ?? ""],
    ["DATE", shortDate(report.statementDate)],
    ["PAGE", "1"],
  ];

  leftRows.forEach(([label, value], index) => {
    const y = 35 + index * 5.5;
    pdf.text(label, MARGIN_X, y);
    pdf.text(":", 29, y);
    pdf.text(value, 33, y, { maxWidth: 105 });
  });

  rightRows.forEach(([label, value], index) => {
    const y = 35 + index * 5.5;
    pdf.text(label, 150, y);
    pdf.text(":", 174, y);
    pdf.text(value, 178, y);
  });

  let y = 64;

  pdf.setFontSize(9);
  pdf.text("ACCOUNT STATEMENT / CONFIRMATION OF TRANSACTIONS", 105, y, {
    align: "center",
  });
  y += 7;

  // Settled positions. The settled row shape is not mapped yet (every sample
  // so far is empty), so only the table frame and a count note are drawn.
  y = sectionTitle(pdf, "SETTLED POSITION(S)", y);

  const settledWidths = [20, 12, 18, 22, 18, 22, 14, 16, 24, 28];
  const settledHeaderH = 4.8;
  const settledBodyH = ROW_H * 2;
  const edge = columnEdges(settledWidths);
  const colX = (index: number) => edge[index] ?? MARGIN_X;
  const span = (from: number, to: number) => colX(to) - colX(from);

  pdf.setFontSize(7.5);
  // Column dividers only run through the header; the body is one open box so
  // the "not available" note is not cut by them.
  drawGrid(pdf, MARGIN_X, y, settledWidths, settledHeaderH * 2);
  pdf.rect(MARGIN_X, y + settledHeaderH * 2, CONTENT_W, settledBodyH);

  // BOUGHT / SOLD group headers sit above their Date/Price sub-columns, and
  // so does "Rollover" over "Prem./Disc.": blank the dividers in the upper row.
  pdf.setFillColor(255, 255, 255);
  pdf.rect(colX(2) + 0.1, y + 0.1, span(2, 4) - 0.2, settledHeaderH - 0.2, "F");
  pdf.rect(colX(4) + 0.1, y + 0.1, span(4, 6) - 0.2, settledHeaderH - 0.2, "F");
  pdf.line(colX(2), y + settledHeaderH, colX(6), y + settledHeaderH);

  const upperY = y + 3.4;
  const lowerY = y + settledHeaderH + 3.4;
  const tallY = y + settledHeaderH + 0.6;

  drawCell(pdf, "Item", colX(0), tallY, span(0, 1), "center");
  drawCell(pdf, "Lots", colX(1), tallY, span(1, 2), "center");
  drawCell(pdf, "** BOUGHT **", colX(2), upperY, span(2, 4), "center");
  drawCell(pdf, "** SOLD **", colX(4), upperY, span(4, 6), "center");
  drawCell(pdf, "Date", colX(2), lowerY, span(2, 3), "center");
  drawCell(pdf, "Price", colX(3), lowerY, span(3, 4), "center");
  drawCell(pdf, "Date", colX(4), lowerY, span(4, 5), "center");
  drawCell(pdf, "Price", colX(5), lowerY, span(5, 6), "center");
  drawCell(pdf, "Spot Rate", colX(6), tallY, span(6, 7), "center");
  drawCell(pdf, "Rollover", colX(7), upperY, span(7, 8), "center");
  drawCell(pdf, "Prem./Disc.", colX(7), lowerY, span(7, 8), "center");
  drawCell(pdf, "Facility Fee", colX(8), tallY, span(8, 9), "center");
  drawCell(pdf, "Profit/Loss", colX(9), tallY, span(9, 10), "center");

  if (report.settledCount > 0) {
    pdf.setFontSize(7);
    pdf.text(
      `${report.settledCount} settled position(s) - detail not available in this download.`,
      MARGIN_X + 2,
      y + settledHeaderH * 2 + 4,
    );
  }

  y += settledHeaderH * 2 + settledBodyH + 10;

  // Open positions
  const openWidths = [22, 20, 16, 24, 24, 24, 20, 20, 24];
  const openLabels = [
    "Item",
    "Date",
    "Lots",
    "Bought",
    "Sold",
    "Closing",
    "Facility Fee",
    "Prem./Disc.",
    "Floating P/L",
  ];
  const openEdge = columnEdges(openWidths);

  y = ensureSpace(pdf, y, 30);
  y = sectionTitle(pdf, "OPEN POSITION(S)", y);

  pdf.setFontSize(7.5);
  drawGrid(pdf, MARGIN_X, y, openWidths, 5.6);
  openLabels.forEach((label, index) => {
    drawCell(
      pdf,
      label,
      openEdge[index] ?? MARGIN_X,
      y + 3.7,
      openWidths[index] ?? 0,
      "center",
    );
  });
  y += 5.6;

  const positions = report.positions.length > 0 ? report.positions : [null];

  for (const position of positions) {
    y = ensureSpace(pdf, y, ROW_H);
    drawGrid(pdf, MARGIN_X, y, openWidths, ROW_H);

    if (position) {
      const cells: Array<[Cell | string, Align]> = [
        [position.productName, "left"],
        [shortDate(position.orderDate), "center"],
        [amount(position.lot, 1), "right"],
        [position.side === "buy" ? amount(position.openPrice, 2) : BLANK, "right"],
        [position.side === "sell" ? amount(position.openPrice, 2) : BLANK, "right"],
        [amount(position.closingPrice, 2), "right"],
        [BLANK, "right"],
        [BLANK, "right"],
        [amount(position.floating), "right"],
      ];

      cells.forEach(([cell, align], index) => {
        drawCell(
          pdf,
          cell,
          openEdge[index] ?? MARGIN_X,
          y + 3.6,
          openWidths[index] ?? 0,
          align,
        );
      });
    }

    y += ROW_H;
  }

  y += 9;

  // Account status
  y = ensureSpace(pdf, y, 46);

  const statusTop = y;
  const statusHeaderH = 6;
  const rowGap = 4.6;
  const statusH = statusHeaderH + 2 + 7 * rowGap + 1.5;

  pdf.setFillColor(238, 238, 238);
  pdf.rect(MARGIN_X, statusTop, CONTENT_W, statusHeaderH, "F");
  pdf.rect(MARGIN_X, statusTop, CONTENT_W, statusH);
  pdf.line(
    MARGIN_X,
    statusTop + statusHeaderH,
    MARGIN_X + CONTENT_W,
    statusTop + statusHeaderH,
  );
  pdf.setFontSize(9);
  pdf.text("ACCOUNT STATUS", 105, statusTop + 4.2, { align: "center" });

  const dividerX = MARGIN_X + 95;
  pdf.line(dividerX, statusTop + statusHeaderH, dividerX, statusTop + statusH);

  // storage, facility fee and VAT are deductions: previousBalance − storage +
  // profitLoss − commissionFee − vat = newBalance (verified on the API sample).
  const leftStatus: Array<[string, Cell]> = [
    ["Previous Balance", amount(report.previousBalance)],
    [
      "Margin In / Out",
      amount(
        report.marginIn === null && report.marginOut === null
          ? null
          : (report.marginIn ?? 0) - (report.marginOut ?? 0),
      ),
    ],
    ["Storage / Rollover Fee ( VAT Included )", amount(negated(report.storage))],
    ["Facility Fee", amount(negated(report.commissionFee))],
    ["V.A.T ( Facility Fee )", amount(negated(report.vat))],
    ["Profit / Loss", amount(report.profitLoss)],
    ["Premium / Discount", amount(report.discount)],
  ];
  const rightStatus: Array<[string, Cell | null]> = [
    ["New Balance", amount(report.newBalance)],
    ["Floating P/L", amount(report.floating)],
    ["Equity", amount(report.equity)],
    ["", null],
    ["Margin Requirement", amount(report.marginRequired)],
    ["Effective Margin", amount(report.effectiveMargin)],
  ];

  pdf.setFontSize(7.5);

  leftStatus.forEach(([label, value], index) => {
    const rowY = statusTop + statusHeaderH + 4 + index * rowGap;
    pdf.text(label, MARGIN_X + 1.5, rowY);
    pdf.text("USD", MARGIN_X + 65, rowY);
    drawCell(pdf, value, MARGIN_X + 70, rowY, 24, "right");
  });

  rightStatus.forEach(([label, value], index) => {
    if (!value) {
      return;
    }

    const rowY = statusTop + statusHeaderH + 4 + index * rowGap;
    pdf.text(label, dividerX + 4, rowY);
    pdf.text("USD", dividerX + 53, rowY);
    drawCell(pdf, value, dividerX + 62, rowY, 35.5, "right");
  });

  y = statusTop + statusH;

  // Footer: legal notice, bilingual, as on the legacy statement.
  // The block is 13mm tall (last line at base + 12.6).
  const base = ensureSpace(pdf, Math.max(y + 20, 265), 13);

  pdf.setFontSize(7);
  pdf.text(
    "Akun Statement / konfirmasi atas transaksi akun ini dianggap sah dan benar jika tidak ada kesalahan yang dilaporkan dalam waktu 2 ( DUA ) hari.",
    105,
    base,
    { align: "center" },
  );
  pdf.text(
    "Ini adalah laporan yang dihasilkan oleh komputer. Dengan demikian, akun statement ini tidak disertai dengan tanda tangan.",
    105,
    base + 3.8,
    { align: "center" },
  );
  pdf.line(MARGIN_X, base + 5.6, MARGIN_X + CONTENT_W, base + 5.6);
  pdf.text(
    "This Account statement / confirmation of transactions are taken to be correct if no errors are reported within TWO days.",
    105,
    base + 9,
    { align: "center" },
  );
  pdf.text(
    "This is a computer generated form. As such, no signature is required.",
    105,
    base + 12.6,
    { align: "center" },
  );

  return pdf;
}
