import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import { riddles } from './data/riddles';

// Change this to your Vercel URL after deployment
const BASE_URL = process.env.BASE_URL || 'https://findthetreasure.vercel.app';

// A4 dimensions in points (72 points = 1 inch)
const PAGE_WIDTH = 595.28;  // 210mm
const PAGE_HEIGHT = 841.89; // 297mm
const MARGIN = 28;          // ~10mm
const QRS_PER_ROW = 3;
const QRS_PER_COL = 3;
const QRS_PER_PAGE = QRS_PER_ROW * QRS_PER_COL;

async function printQRCodes() {
  console.log(`Generating ${riddles.length} QR codes for PDF...\n`);

  // Generate QR code buffers
  const qrDataList: { id: string; buffer: Buffer }[] = [];

  for (const riddle of riddles) {
    const url = `${BASE_URL}/qr/scan?id=${riddle.id}`;

    try {
      const buffer = await QRCode.toBuffer(url, {
        width: 300,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });

      qrDataList.push({ id: riddle.id, buffer });
      console.log(`✓ Generated: ${riddle.id}`);
    } catch (err) {
      console.error(`✗ Failed to generate QR for ${riddle.id}:`, err);
    }
  }

  // Calculate grid dimensions
  const usableWidth = PAGE_WIDTH - (MARGIN * 2);
  const usableHeight = PAGE_HEIGHT - (MARGIN * 2) - 50; // 50 for header
  const cellWidth = usableWidth / QRS_PER_ROW;
  const cellHeight = usableHeight / QRS_PER_COL;
  const qrSize = Math.min(cellWidth, cellHeight) - 40; // padding for label

  // Create PDF
  const pdfPath = path.join(__dirname, '..', 'qr-codes.pdf');
  const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
  const stream = fs.createWriteStream(pdfPath);
  doc.pipe(stream);

  const totalPages = Math.ceil(qrDataList.length / QRS_PER_PAGE);

  for (let i = 0; i < qrDataList.length; i += QRS_PER_PAGE) {
    if (i > 0) {
      doc.addPage();
    }

    const pageNumber = Math.floor(i / QRS_PER_PAGE) + 1;
    const pageQRs = qrDataList.slice(i, i + QRS_PER_PAGE);

    // Page header
    doc.fontSize(14)
      .font('Helvetica-Bold')
      .text(`Secret Santa Treasure Hunt - QR Codes (Page ${pageNumber} of ${totalPages})`,
        MARGIN, MARGIN, { align: 'center', width: usableWidth });

    // Header underline
    doc.strokeColor('#c9a227')
      .lineWidth(2)
      .moveTo(MARGIN, MARGIN + 25)
      .lineTo(PAGE_WIDTH - MARGIN, MARGIN + 25)
      .stroke();

    // Draw QR codes in grid
    for (let j = 0; j < pageQRs.length; j++) {
      const qr = pageQRs[j];
      const row = Math.floor(j / QRS_PER_ROW);
      const col = j % QRS_PER_ROW;

      const x = MARGIN + (col * cellWidth) + (cellWidth - qrSize) / 2;
      const y = MARGIN + 40 + (row * cellHeight) + 10;

      // Draw dashed border
      doc.strokeColor('#cccccc')
        .lineWidth(1)
        .dash(3, { space: 3 })
        .rect(MARGIN + (col * cellWidth) + 5, MARGIN + 35 + (row * cellHeight), cellWidth - 10, cellHeight - 5)
        .stroke()
        .undash();

      // Draw QR code
      doc.image(qr.buffer, x, y, { width: qrSize, height: qrSize });

      // Draw label
      const label = qr.id.replace(/_/g, ' ').toUpperCase();
      doc.fontSize(9)
        .font('Helvetica-Bold')
        .fillColor('#333333')
        .text(label, MARGIN + (col * cellWidth), y + qrSize + 5, {
          width: cellWidth,
          align: 'center'
        });
    }
  }

  doc.end();

  await new Promise<void>((resolve) => stream.on('finish', resolve));

  console.log(`\n✅ PDF saved to: ${pdfPath}`);
  console.log(`   Total QRs: ${qrDataList.length}`);
  console.log(`   Pages: ${totalPages}`);
}

printQRCodes().catch(console.error);
