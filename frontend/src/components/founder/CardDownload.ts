/**
 * ARBINIK_MONEY — High-Resolution Card Preview Exporter & Downloader
 * Generates and downloads real 2x retina PNG preview cards for Founder Membership and Debit Card Preview.
 */

import founderPhotoSrc from '../../assets/founder-nikhil-kumar.jpg';
import founderSignatureSrc from '../../assets/founder-signature.jpg';

interface DownloadCardOptions {
  cardType: 'membership' | 'debit';
  side: 'front' | 'back';
  founderName?: string;
  designation?: string;
  memberId?: string;
  signatureUrl?: string | null;
}

export const downloadCardPreview = async ({
  cardType,
  side,
  founderName = 'NIKHIL KUMAR',
  designation = 'FOUNDER',
  memberId = 'ABK-FNDR-2026-0001',
  signatureUrl = null,
}: DownloadCardOptions): Promise<void> => {
  const width = 880;
  const height = 556;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Helper: Rounded rectangle
  const roundRect = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };

  // Helper: Load image
  const loadImage = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
      img.src = src;
    });

  // Base clipping for card boundary
  roundRect(ctx, 0, 0, width, height, 32);
  ctx.clip();

  // Background gradient: Midnight Navy (#101B35) & Royal Blue (#245BDB)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (cardType === 'membership') {
    bgGrad.addColorStop(0, '#0D1426');
    bgGrad.addColorStop(0.45, '#101B35');
    bgGrad.addColorStop(1, '#1A3B8B');
  } else {
    // Debit Card Preview: Deep Navy with Indigo Sheen
    bgGrad.addColorStop(0, '#0A0F1D');
    bgGrad.addColorStop(0.5, '#101B35');
    bgGrad.addColorStop(1, '#245BDB');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle Guilloché security lines
  ctx.save();
  ctx.strokeStyle = 'rgba(32, 191, 229, 0.08)';
  ctx.lineWidth = 1;
  for (let i = -width; i < width * 2; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.bezierCurveTo(i + 150, height * 0.3, i - 100, height * 0.7, i + width, height);
    ctx.stroke();
  }
  ctx.restore();

  // Draw Card Content based on type and side
  if (side === 'front') {
    // FRONT SIDE

    // Brand wordmark
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px "Outfit", "Inter", sans-serif';
    ctx.fillText('ARBINIK', 50, 75);
    ctx.fillStyle = '#20BFE5'; // Digital Cyan
    ctx.fillText('_MONEY', 215, 75);

    // Tagline / Subtitle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '500 16px "Inter", sans-serif';
    ctx.fillText(
      cardType === 'membership'
        ? 'FOUNDER MEMBERSHIP • TIER 1'
        : 'PREMIUM DIGITAL DEBIT • DEMO PREVIEW',
      50,
      105
    );

    if (cardType === 'membership') {
      // Security Microchip / Holographic Emblem
      const chipX = 50;
      const chipY = 160;
      ctx.fillStyle = 'rgba(32, 191, 229, 0.15)';
      roundRect(ctx, chipX, chipY, 90, 70, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(32, 191, 229, 0.6)';
      ctx.lineWidth = 2;
      roundRect(ctx, chipX, chipY, 90, 70, 10);
      ctx.stroke();

      // Chip grid pattern
      ctx.fillStyle = '#20BFE5';
      ctx.fillRect(chipX + 20, chipY + 15, 50, 40);
      ctx.fillStyle = '#101B35';
      ctx.fillRect(chipX + 42, chipY + 15, 6, 40);
      ctx.fillRect(chipX + 20, chipY + 32, 50, 6);

      // Unique Membership Ref
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '600 16px "Inter", sans-serif';
      ctx.fillText('MEMBERSHIP IDENTIFIER', 50, 310);

      ctx.fillStyle = '#20BFE5';
      ctx.font = 'bold 32px "JetBrains Mono", monospace';
      ctx.fillText(memberId, 50, 350);

      // Cardholder Name
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '600 16px "Inter", sans-serif';
      ctx.fillText('FOUNDER NAME', 50, 430);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px "Outfit", "Inter", sans-serif';
      ctx.fillText(founderName, 50, 470);

      // Designation Pill on Right
      ctx.fillStyle = 'rgba(36, 91, 219, 0.35)';
      roundRect(ctx, width - 260, 435, 210, 45, 10);
      ctx.fill();
      ctx.strokeStyle = '#20BFE5';
      ctx.lineWidth = 1.5;
      roundRect(ctx, width - 260, 435, 210, 45, 10);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px "Inter", sans-serif';
      ctx.fillText('EXECUTIVE FOUNDER', width - 245, 464);
    } else {
      // DEBIT CARD PREVIEW (FRONT)

      // EMV Gold Chip
      const chipX = 50;
      const chipY = 160;
      const chipGrad = ctx.createLinearGradient(chipX, chipY, chipX + 95, chipY + 75);
      chipGrad.addColorStop(0, '#FFE27A');
      chipGrad.addColorStop(0.5, '#C99E32');
      chipGrad.addColorStop(1, '#A0761C');
      ctx.fillStyle = chipGrad;
      roundRect(ctx, chipX, chipY, 95, 75, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.lineWidth = 2;
      roundRect(ctx, chipX, chipY, 95, 75, 12);
      ctx.stroke();

      // Chip internal lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(chipX + 47, chipY);
      ctx.lineTo(chipX + 47, chipY + 75);
      ctx.moveTo(chipX, chipY + 37);
      ctx.lineTo(chipX + 95, chipY + 37);
      ctx.stroke();

      // Contactless waves icon
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(chipX + 130, chipY + 37, 12, -0.6, 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(chipX + 130, chipY + 37, 20, -0.6, 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(chipX + 130, chipY + 37, 28, -0.6, 0.6);
      ctx.stroke();

      // DEMO Banner Badge (Top Right)
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      roundRect(ctx, width - 240, 50, 190, 40, 8);
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.5;
      roundRect(ctx, width - 240, 50, 190, 40, 8);
      ctx.stroke();

      ctx.fillStyle = '#F87171';
      ctx.font = 'bold 15px "Inter", sans-serif';
      ctx.fillText('DEMO PREVIEW ONLY', width - 225, 75);

      // Masked Card Number
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 38px "JetBrains Mono", monospace';
      ctx.fillText('••••   ••••   ••••   2026', 50, 340);

      // Cardholder Name & Valid Thru
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '600 15px "Inter", sans-serif';
      ctx.fillText('CARDHOLDER NAME', 50, 430);
      ctx.fillText('VALID THRU', 420, 430);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px "Outfit", "Inter", sans-serif';
      ctx.fillText(founderName, 50, 470);

      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText('12/30', 420, 470);

      // Network branding (Bottom Right)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '900 28px "Outfit", sans-serif';
      ctx.fillText('RuPay', width - 160, 470);
      ctx.fillStyle = '#20BFE5';
      ctx.font = 'bold 13px "Inter", sans-serif';
      ctx.fillText('GLOBAL', width - 160, 490);
    }
  } else {
    // BACK SIDE

    if (cardType === 'debit') {
      // Magnetic Stripe across top
      ctx.fillStyle = '#05070D';
      ctx.fillRect(0, 40, width, 85);
    }

    const contentStartY = cardType === 'debit' ? 150 : 50;

    // Founder Photo Box on left
    try {
      const photoImg = await loadImage(founderPhotoSrc);
      const photoX = 50;
      const photoY = contentStartY;
      const photoW = 160;
      const photoH = 200;

      ctx.save();
      roundRect(ctx, photoX, photoY, photoW, photoH, 16);
      ctx.clip();
      ctx.drawImage(photoImg, photoX, photoY, photoW, photoH);
      ctx.restore();

      ctx.strokeStyle = '#20BFE5';
      ctx.lineWidth = 2.5;
      roundRect(ctx, photoX, photoY, photoW, photoH, 16);
      ctx.stroke();

      // Caption below photo
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px "Inter", sans-serif';
      ctx.fillText('NIKHIL KUMAR', photoX + 10, photoY + photoH + 28);
      ctx.fillStyle = '#20BFE5';
      ctx.font = 'bold 12px "Inter", sans-serif';
      ctx.fillText('FOUNDER & ARCHITECT', photoX + 10, photoY + photoH + 46);
    } catch {
      // fallback box
    }

    // Right side: Signature strip & Details
    const rightX = 240;

    // Signature Area
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '600 14px "Inter", sans-serif';
    ctx.fillText('AUTHORIZED FOUNDER SIGNATURE', rightX, contentStartY + 15);

    // Signature White Strip
    const sigW = width - rightX - 50;
    const sigH = 80;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, rightX, contentStartY + 25, sigW, sigH, 8);
    ctx.fill();

    const sigToLoad = signatureUrl || founderSignatureSrc;
    if (sigToLoad) {
      try {
        const sigImg = await loadImage(sigToLoad);
        ctx.save();
        if (!signatureUrl) {
          // Default photo is rotated 90 deg counter-clockwise
          const centerX = rightX + sigW / 2;
          const centerY = contentStartY + 25 + sigH / 2;
          ctx.translate(centerX, centerY);
          ctx.rotate(-Math.PI / 2);
          ctx.drawImage(sigImg, -sigH / 2 + 5, -sigW / 2 + 20, sigH - 10, sigW - 40);
        } else {
          ctx.drawImage(sigImg, rightX + 20, contentStartY + 30, sigW - 40, sigH - 10);
        }
        ctx.restore();
      } catch {
        ctx.fillStyle = '#101B35';
        ctx.font = 'bold 22px "Inter", sans-serif';
        ctx.fillText('NIKHIL KUMAR', rightX + 30, contentStartY + 72);
      }
    } else {
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 20px "Inter", sans-serif';
      ctx.fillText('SIGNATURE', rightX + 30, contentStartY + 72);
    }

    if (cardType === 'debit') {
      // CVV Security Box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      roundRect(ctx, width - 120, contentStartY + 25, 70, sigH, 8);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic bold 22px "JetBrains Mono", monospace';
      ctx.fillText('•••', width - 102, contentStartY + 72);
    }

    // Disclaimers & Official Info
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '500 13px "Inter", sans-serif';
    ctx.fillText(
      cardType === 'membership'
        ? 'ARBINIK_MONEY FOUNDER IDENTITY VERIFICATION'
        : 'DEMO PREVIEW • NOT AN ISSUED OR ACTIVATED PAYMENT CARD',
      rightX,
      contentStartY + 145
    );

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '400 12px "Inter", sans-serif';
    ctx.fillText('Official Portal: www.arbinik.com • Support: support@arbinik.com', rightX, contentStartY + 175);
    ctx.fillText('Emergency India Priority Desk: 1800-ARBINIK-PAY (24/7)', rightX, contentStartY + 195);
    ctx.fillText('Dual-Key Distributed Ledger Cryptographic Proof', rightX, contentStartY + 215);
  }

  // Generate PNG data URL and trigger browser download
  const dataUrl = canvas.toDataURL('image/png');
  const filename = `ARBINIK_MONEY_${cardType === 'membership' ? 'Founder_Membership_Card' : 'Debit_Card_Preview'}_${side.toUpperCase()}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
