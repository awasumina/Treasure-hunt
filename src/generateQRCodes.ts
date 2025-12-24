import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { riddles } from './data/riddles';

// Change this to your Vercel URL after deployment
const BASE_URL = process.env.BASE_URL || 'https://findthetreasure.vercel.app';

async function generateQRCodes() {
  const outputDir = path.join(__dirname, '..', 'qr-codes');

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`Generating ${riddles.length} QR codes...\n`);

  // Generate individual QR code PNGs
  const qrDataList: { id: string; dataUrl: string; url: string }[] = [];

  for (const riddle of riddles) {
    const url = `${BASE_URL}/qr/scan?id=${riddle.id}`;
    const filename = `qr-${riddle.id}.png`;
    const filepath = path.join(outputDir, filename);

    try {
      // Generate PNG file
      await QRCode.toFile(filepath, url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });

      // Generate data URL for HTML
      const dataUrl = await QRCode.toDataURL(url, {
        width: 200,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });

      qrDataList.push({ id: riddle.id, dataUrl, url });
      console.log(`✓ Generated: ${filename}`);
    } catch (err) {
      console.error(`✗ Failed to generate QR for ${riddle.id}:`, err);
    }
  }

  // Generate printable HTML with 3x3 grid per page
  const QRS_PER_PAGE = 9;
  const pages: string[] = [];

  for (let i = 0; i < qrDataList.length; i += QRS_PER_PAGE) {
    const pageQRs = qrDataList.slice(i, i + QRS_PER_PAGE);
    const pageNumber = Math.floor(i / QRS_PER_PAGE) + 1;

    let gridHtml = '';
    for (let j = 0; j < pageQRs.length; j++) {
      const qr = pageQRs[j];
      gridHtml += `
        <div class="qr-cell">
          <img src="${qr.dataUrl}" alt="${qr.id}" />
          <div class="qr-label">${qr.id.replace('_', ' ').toUpperCase()}</div>
        </div>`;
    }

    // Add empty cells to complete the grid if needed
    const emptyCells = QRS_PER_PAGE - pageQRs.length;
    for (let k = 0; k < emptyCells; k++) {
      gridHtml += `<div class="qr-cell empty"></div>`;
    }

    pages.push(`
      <div class="page">
        <div class="page-header">Secret Santa Treasure Hunt - QR Codes (Page ${pageNumber})</div>
        <div class="qr-grid">
          ${gridHtml}
        </div>
      </div>
    `);
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Secret Santa Treasure Hunt - QR Codes</title>
  <style>
    @page {
      size: A4;
      margin: 10mm;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
    }
    
    .page {
      width: 210mm;
      min-height: 297mm;
      padding: 10mm;
      margin: 0 auto 20px;
      background: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      page-break-after: always;
    }
    
    .page:last-child {
      page-break-after: auto;
    }
    
    .page-header {
      text-align: center;
      font-size: 16pt;
      font-weight: 600;
      color: #333;
      margin-bottom: 8mm;
      padding-bottom: 4mm;
      border-bottom: 2px solid #ffd700;
    }
    
    .qr-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 5mm;
      height: calc(297mm - 40mm);
    }
    
    .qr-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 2px dashed #ddd;
      border-radius: 8px;
      padding: 5mm;
    }
    
    .qr-cell.empty {
      border-color: transparent;
    }
    
    .qr-cell img {
      width: 45mm;
      height: 45mm;
      object-fit: contain;
    }
    
    .qr-label {
      margin-top: 3mm;
      font-size: 10pt;
      font-weight: 600;
      color: #333;
      text-align: center;
    }
    
    @media print {
      body {
        background: white;
      }
      
      .page {
        box-shadow: none;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  ${pages.join('\n')}
</body>
</html>`;

  const htmlPath = path.join(outputDir, 'qr-codes-printable.html');
  fs.writeFileSync(htmlPath, html);

  console.log(`\n✅ QR codes saved to: ${outputDir}`);
  console.log(`📄 Printable HTML: ${htmlPath}`);
  console.log(`   Total QRs: ${qrDataList.length}`);
  console.log(`   Pages: ${pages.length}`);
  console.log('\n💡 Open the HTML file in a browser and print to PDF (Ctrl+P)');
  console.log('\nRemember to update BASE_URL after deploying!');
}

generateQRCodes();
