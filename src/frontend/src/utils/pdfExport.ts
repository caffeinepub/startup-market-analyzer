import jsPDF from "jspdf";
import type { AnalysisResult } from "../backend.d";

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

export function exportAnalysisPDF(
  analysis: AnalysisResult,
  startupName: string,
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = 210;
  const margin = 18;
  const contentW = pageW - margin * 2;
  let y = margin;

  // ── Title Page ─────────────────────────────────────────────
  // Header bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 55, "F");

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("Startup Market Analysis", margin, 22);

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text(startupName, margin, 34);

  // Date
  const date = new Date(Number(analysis.createdAt) / 1_000_000);
  doc.setFontSize(9);
  doc.setTextColor(180, 200, 220);
  doc.text(
    `Generated on ${date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
    margin,
    45,
  );

  // Viability score badge
  const score = Number(analysis.viabilityScore);
  const scoreColor =
    score >= 70 ? [34, 197, 94] : score >= 40 ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.roundedRect(pageW - margin - 42, 12, 42, 34, 4, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(`${score}`, pageW - margin - 21, 33, { align: "center" });
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("VIABILITY", pageW - margin - 21, 42, { align: "center" });

  y = 68;

  // ── Market Sizing ──────────────────────────────────────────
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Market Sizing", margin, y);
  y += 6;
  doc.setDrawColor(34, 197, 94);
  doc.setLineWidth(0.8);
  doc.line(margin, y, margin + 40, y);
  y += 8;

  const marketCols = [
    { label: "TAM – Total Addressable Market", value: analysis.tamEstimate },
    {
      label: "SAM – Serviceable Addressable Market",
      value: analysis.samEstimate,
    },
    {
      label: "SOM – Serviceable Obtainable Market",
      value: analysis.somEstimate,
    },
  ];

  for (const col of marketCols) {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentW, 14, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(col.label, margin + 4, y + 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(col.value, margin + 4, y + 12);
    y += 17;
  }

  y += 6;

  // ── SWOT Analysis ──────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("SWOT Analysis", margin, y);
  y += 6;
  doc.setDrawColor(34, 197, 94);
  doc.line(margin, y, margin + 40, y);
  y += 8;

  const halfW = (contentW - 4) / 2;
  const swotSections = [
    {
      label: "Strengths",
      items: analysis.swotStrengths,
      color: [34, 197, 94] as [number, number, number],
    },
    {
      label: "Weaknesses",
      items: analysis.swotWeaknesses,
      color: [239, 68, 68] as [number, number, number],
    },
    {
      label: "Opportunities",
      items: analysis.swotOpportunities,
      color: [59, 130, 246] as [number, number, number],
    },
    {
      label: "Threats",
      items: analysis.swotThreats,
      color: [234, 179, 8] as [number, number, number],
    },
  ];

  for (let i = 0; i < 4; i += 2) {
    const left = swotSections[i];
    const right = swotSections[i + 1];
    const startY = y;

    const renderSwot = (
      section: (typeof swotSections)[0],
      xOff: number,
    ): number => {
      let sy = startY;
      doc.setFillColor(section.color[0], section.color[1], section.color[2]);
      doc.roundedRect(xOff, sy, halfW, 7, 2, 2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(section.label, xOff + 3, sy + 5);
      sy += 9;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      for (const item of section.items.slice(0, 5)) {
        sy = addWrappedText(doc, `• ${item}`, xOff + 2, sy, halfW - 4, 4.5);
        sy += 1;
      }
      return sy;
    };

    const leftEnd = renderSwot(left, margin);
    const rightEnd = renderSwot(right, margin + halfW + 4);
    y = Math.max(leftEnd, rightEnd) + 6;

    if (y > 260 && i < 2) {
      doc.addPage();
      y = margin;
    }
  }

  // ── Roadmap ────────────────────────────────────────────────
  if (y > 220) {
    doc.addPage();
    y = margin;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("Roadmap Milestones", margin, y);
  y += 6;
  doc.setDrawColor(34, 197, 94);
  doc.line(margin, y, margin + 40, y);
  y += 8;

  for (let i = 0; i < analysis.roadmapMilestones.length; i++) {
    const milestone = analysis.roadmapMilestones[i];
    if (y > 260) {
      doc.addPage();
      y = margin;
    }

    doc.setFillColor(34, 197, 94);
    doc.circle(margin + 3, y + 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(milestone.title, margin + 10, y + 4);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Phase: ${milestone.phase}  |  Timeline: ${milestone.timelineMonths} months`,
      margin + 10,
      y + 9,
    );

    y += 12;
    doc.setTextColor(51, 65, 85);
    y = addWrappedText(
      doc,
      milestone.description,
      margin + 10,
      y,
      contentW - 10,
      4.5,
    );
    y += 4;

    // Connector line
    if (i < analysis.roadmapMilestones.length - 1) {
      doc.setDrawColor(200, 210, 220);
      doc.setLineWidth(0.3);
      doc.line(margin + 3, y - 2, margin + 3, y + 3);
      y += 2;
    }
  }

  // ── Suggestions ────────────────────────────────────────────
  if (y > 230) {
    doc.addPage();
    y = margin;
  } else {
    y += 6;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("AI Suggestions", margin, y);
  y += 6;
  doc.setDrawColor(34, 197, 94);
  doc.line(margin, y, margin + 40, y);
  y += 8;

  for (let i = 0; i < analysis.suggestions.length; i++) {
    if (y > 268) {
      doc.addPage();
      y = margin;
    }
    doc.setFillColor(241, 245, 249);
    const textLines = doc.splitTextToSize(
      `${i + 1}. ${analysis.suggestions[i]}`,
      contentW - 8,
    );
    const boxH = textLines.length * 5 + 4;
    doc.roundedRect(margin, y, contentW, boxH, 2, 2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(textLines, margin + 4, y + 5.5);
    y += boxH + 4;
  }

  // ── Footer ─────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(150, 160, 175);
    doc.text(
      `Startup Market Analyzer  |  Page ${p} of ${pageCount}`,
      pageW / 2,
      295,
      { align: "center" },
    );
  }

  doc.save(`${startupName.replace(/\s+/g, "_")}_Analysis.pdf`);
}
