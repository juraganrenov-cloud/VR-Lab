import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sizes = [192, 512];
const publicDir = join(__dirname, '../public');

async function generateIcons() {
  for (const size of sizes) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
        <rect width="512" height="512" fill="#646cff"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="120" font-weight="bold">PWA</text>
      </svg>
    `;
    
    await sharp(Buffer.from(svg))
      .png()
      .toFile(join(publicDir, `pwa-${size}x${size}.png`));
    
    console.log(`Generated pwa-${size}x${size}.png`);
  }
  
  // Generate apple-touch-icon
  const appleSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 512 512">
      <rect width="512" height="512" fill="#646cff"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="120" font-weight="bold">PWA</text>
    </svg>
  `;
  
  await sharp(Buffer.from(appleSvg))
    .png()
    .toFile(join(publicDir, 'apple-touch-icon.png'));
  
  console.log('Generated apple-touch-icon.png');
}

generateIcons().catch(console.error);
