const PDF2Json = require("pdf2json");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

async function extractTextFromPDF(buffer) {
  return new Promise((resolve, reject) => {
    const parser = new PDF2Json();
    parser.on("pdfParser_dataReady", (data) => {
      const text = data.Pages.map(page =>
        page.Texts.map(t => { try { return decodeURIComponent(t.R[0].T); } catch(e) { return t.R[0].T; } }).join(" ")
      ).join("\n");
      resolve(text);
    });
    parser.on("pdfParser_dataError", reject);
    parser.parseBuffer(buffer);
  });
}

async function generateTailoredPDF(candidateName, role, tailoredBullets) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 50;
  const pageWidth = 612;
  const contentWidth = pageWidth - margin * 2;
  let y = 742;

  // Name
  page.drawText(candidateName, {
    x: margin, y, size: 24, font: boldFont, color: rgb(0.05, 0.05, 0.05)
  });
  y -= 28;

  // Role
  page.drawText(`Applying for: ${role}`, {
    x: margin, y, size: 11, font, color: rgb(0.4, 0.4, 0.4)
  });
  y -= 20;

  // Divider
  page.drawLine({
    start: { x: margin, y }, end: { x: pageWidth - margin, y },
    thickness: 1, color: rgb(0.7, 0.7, 0.7)
  });
  y -= 24;

  // Section header
  page.drawText("TAILORED EXPERIENCE", {
    x: margin, y, size: 10, font: boldFont, color: rgb(0.2, 0.2, 0.2)
  });
  y -= 18;

  // Bullets with word wrap
  for (const bullet of tailoredBullets) {
    if (y < 60) break;

    const words = bullet.split(" ");
    let line = "• ";
    const lines = [];

    for (const word of words) {
      const testLine = line + word + " ";
      const width = font.widthOfTextAtSize(testLine, 10);
      if (width > contentWidth && line !== "• ") {
        lines.push(line.trim());
        line = "  " + word + " "; // indent continuation
      } else {
        line = testLine;
      }
    }
    if (line.trim()) lines.push(line.trim());

    for (const l of lines) {
      if (y < 60) break;
      page.drawText(l, {
        x: margin, y, size: 10, font, color: rgb(0.15, 0.15, 0.15)
      });
      y -= 16;
    }
    y -= 6; // space between bullets
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

module.exports = { extractTextFromPDF, generateTailoredPDF };