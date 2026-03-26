const fs = require("fs");
const path = require("path");
const { PDFDocument } = require("pdf-lib");

async function mergePDFs(inputDir, outputPath) {
  const mergedPdf = await PDFDocument.create();

  const files = fs
    .readdirSync(inputDir)
    .filter((f) => f.toLowerCase().endsWith(".pdf"))
    .sort();

  for (const file of files) {
    const filePath = path.join(inputDir, file);
    const pdfBytes = fs.readFileSync(filePath);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
    console.log(`✅ Adicionado: ${file}`);
  }

  const finalPdfBytes = await mergedPdf.save();
  fs.writeFileSync(outputPath, finalPdfBytes);
  console.log(`🎉 PDF final salvo como: ${outputPath}`);
}

mergePDFs("pdf-bizurados", "saida-final.pdf");
