import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { initialQRs } from './data/riddles';

// Change this to your Vercel URL after deployment
const BASE_URL = process.env.BASE_URL || 'https://findthetreasure.vercel.app';

async function generateQRCodes() {
  const outputDir = path.join(__dirname, '..', 'qr-codes');

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`Generating ${initialQRs.length} initial QR codes...\n`);

  for (const qr of initialQRs) {
    const url = `${BASE_URL}/qr/scan?id=${qr.id}`;
    const filename = `qr-${qr.id}.png`;
    const filepath = path.join(outputDir, filename);

    try {
      await QRCode.toFile(filepath, url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
      console.log(`✓ Generated: ${filename}`);
      console.log(`  Hint: ${qr.hint}`);
      console.log(`  URL: ${url}\n`);
    } catch (err) {
      console.error(`✗ Failed to generate QR for ${qr.id}:`, err);
    }
  }

  console.log(`\nQR codes saved to: ${outputDir}`);
  console.log('\nRemember to update BASE_URL after deploying to Vercel!');
}

generateQRCodes();
