import { schedules } from "../data/schedules";

const DAYS = [
  { key: "monThu", label: "Monday - Thursday", color: [143, 170, 150] }, // sage
  { key: "friday", label: "Friday", color: [196, 150, 150] }, // dusty rose
  { key: "saturday", label: "Saturday", color: [150, 150, 190] }, // soft lavender
];

const PAPER = [245, 242, 235]; // warm sand
const BAND = [120, 142, 165]; // dusty blue
const INK = [58, 63, 71];
const MUTED = [112, 118, 128];

const tint = ([r, g, b], amount) => [
  Math.round(r + (255 - r) * amount),
  Math.round(g + (255 - g) * amount),
  Math.round(b + (255 - b) * amount),
];

// Builds "Bus Schedule.pdf" for one route + period: To Campus first, then
// From Campus below it, each with every day group laid out as its own column.
// English-only: the built-in PDF fonts can't draw Chinese, and the schedule
// data itself is English.
const DIRECTIONS = [
  { key: "toCampus", label: "To Campus" },
  { key: "fromCampus", label: "From Campus" },
];

export async function downloadSchedulePdf({ periodMeta, routeMeta, periodId, routeId }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;
  const gap = 5;
  const bottom = pageH - 16;
  const bandH = 32;

  const paintPage = (first) => {
    doc.setFillColor(...PAPER);
    doc.rect(0, 0, pageW, pageH, "F");
    if (first) {
      doc.setFillColor(...BAND);
      doc.rect(0, 0, pageW, bandH, "F");
    }
  };

  paintPage(true);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("TARUMT Bus Schedule", margin, 14);
  doc.setFontSize(11);
  doc.text(routeMeta?.label ?? routeId, margin, 21);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(periodMeta?.label ?? periodId, margin, 27);

  const route = schedules?.[periodId]?.[routeId];
  const blocks = DIRECTIONS.map((dir) => ({
    ...dir,
    days: DAYS.filter((d) => route?.[dir.key]?.[d.key]?.length),
  })).filter((b) => b.days.length > 0);

  if (blocks.length === 0) {
    doc.setTextColor(...INK);
    doc.setFontSize(11);
    doc.text("No schedule data entered yet for this route.", margin, bandH + 12);
  }

  const usable = pageW - margin * 2;
  // Where the next block starts; each block begins below the longest column
  // of the one before it.
  let cursor = { page: 1, y: bandH + 8 };

  const addPagesUpTo = (page) => {
    while (doc.getNumberOfPages() < page) {
      doc.addPage();
      paintPage(false);
    }
  };

  for (const block of blocks) {
    // Block heading ("To Campus" / "From Campus"), kept with its first rows.
    if (cursor.y + 30 > bottom) cursor = { page: cursor.page + 1, y: margin };
    addPagesUpTo(cursor.page);
    doc.setPage(cursor.page);
    doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(block.label, margin, cursor.y + 4);
    const startY = cursor.y + 9;
    const startPage = cursor.page;
    const { days } = block;
    const colW = Math.min(88, (usable - gap * (days.length - 1)) / days.length);
    let end = { page: startPage, y: startY };

    // Each column keeps its own page + cursor, so a long day can continue on
    // the next page without disturbing the shorter ones.
    days.forEach((day, i) => {
      const x = margin + i * (colW + gap);
      const col = { page: startPage, y: startY };

      const goTo = (needed) => {
        if (col.y + needed > bottom) {
          col.page += 1;
          addPagesUpTo(col.page);
          col.y = margin;
        }
        doc.setPage(col.page);
      };

      goTo(10);
      doc.setFillColor(...day.color);
      doc.roundedRect(x, col.y, colW, 8, 2, 2, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(day.label, x + colW / 2, col.y + 5.4, { align: "center" });
      col.y += 11;

      let stripe = 0;
      for (const entry of route[block.key][day.key]) {
        if (!entry.time) {
          // Note-only row: a stop sequence or a break.
          doc.setFont("helvetica", "italic");
          doc.setFontSize(7.5);
          const lines = doc.splitTextToSize(entry.note, colW - 6);
          const h = lines.length * 3.3 + 3.5;
          goTo(h);
          doc.setFillColor(...tint(day.color, 0.72));
          doc.roundedRect(x, col.y, colW, h, 1.5, 1.5, "F");
          doc.setTextColor(...MUTED);
          doc.text(lines, x + 3, col.y + 4);
          col.y += h + 2;
          stripe = 0;
          continue;
        }

        goTo(6.4);
        if (stripe % 2 === 0) {
          doc.setFillColor(...tint(day.color, 0.85));
          doc.rect(x, col.y - 0.6, colW, 6.2, "F");
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...INK);
        doc.text(entry.time, x + colW / 2, col.y + 3.8, { align: "center" });
        if (entry.note) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(...MUTED);
          doc.text(entry.note, x + colW - 3, col.y + 3.8, { align: "right", maxWidth: colW / 2 - 12 });
        }
        col.y += 6.2;
        stripe += 1;
      }

      if (col.page > end.page || (col.page === end.page && col.y > end.y)) end = { ...col };
    });

    cursor = { page: end.page, y: end.y + 8 };
  }

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      "Not an official TARUMT document. Schedules and routes may be inaccurate.",
      margin,
      pageH - 8
    );
    doc.text(`${p} / ${pages}`, pageW - margin, pageH - 8, { align: "right" });
  }

  doc.save("Bus Schedule.pdf");
}
