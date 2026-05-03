class InventoryStickerPdf {
  static carfaxLogo = 'data:image/png;base64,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';

  static generateHTML(stickerData) {
    return `
      <html>
      <head>
        <style>
          @page {
            margin: 10mm;
            size: A4;
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
          }
          .sticker {
            border: 1px solid #000;
            padding: 15px;
            margin-bottom: 20px;
            page-break-inside: avoid;
          }
          .header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
          }
          .dealer-info {
            font-size: 12px;
            line-height: 1.3;
          }
          .vehicle-info {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .details-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
            margin-bottom: 15px;
          }
          .detail-item {
            font-size: 12px;
            line-height: 1.4;
          }
          .label {
            font-weight: bold;
          }
          .qr-codes {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 10px;
          }
          .qr-code {
            width: 80px;
            height: 80px;
          }
          .qr-label {
            font-size: 10px;
            text-align: center;
            margin-top: 4px;
          }
          @media print {
            .sticker {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        ${Array.isArray(stickerData) ? stickerData.map(sticker => InventoryStickerPdf.generateStickerHTML(sticker)).join('') : ''}
      </body>
      </html>
    `;
  }

  static generateStickerHTML(sticker) {
    const formatPrice = (price) => {
      // Helper function to convert string price to number
      const convertPriceToNumber = (priceStr) => {
        if (typeof priceStr === 'number') return priceStr;
        if (typeof priceStr !== 'string') return null;
        // Remove $ and commas, then convert to number
        return parseFloat(priceStr.replace(/[$,]/g, ''));
      };

      // First try the provided price
      const numericPrice = convertPriceToNumber(price);
      if (numericPrice) {
        return `$${numericPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }

      // Try MSRP as fallback
      const msrpPrice = convertPriceToNumber(sticker.msrp);
      if (msrpPrice) {
        return `$${msrpPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }

      return 'Call for Price';
    };

    const sanitizeInput = (text) => {
      if (!text) return 'N/A';
      return text.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    };

    // Format packages
    const formatPackages = () => {
      const packages = [];
      if (sticker.package1) packages.push(sanitizeInput(sticker.package1));
      if (sticker.package2) packages.push(sanitizeInput(sticker.package2));
      if (sticker.package3) packages.push(sanitizeInput(sticker.package3));
      if (sticker.package4) packages.push(sanitizeInput(sticker.package4));
      if (sticker.package5) packages.push(sanitizeInput(sticker.package5));
      return packages.filter(pkg => pkg !== 'N/A').join(', ') || 'No Packages';
    };

    // Format features/options
    const formatOptions = () => {
      if (!sticker.optionList || !Array.isArray(sticker.optionList)) return 'No Features';
      return sticker.optionList
        .map(option => sanitizeInput(option.name))
        .join(', ') || 'No Features';
    };

    return `
      <div class="sticker">
        <div class="header">
          <div class="dealer-info">
            <div><strong>${sanitizeInput(sticker.storeName)}</strong></div>
            <div>${sanitizeInput(sticker.storeAddress)}</div>
            <div>${sanitizeInput(sticker.storeCity)}, ${sanitizeInput(sticker.storeZip)}</div>
            <div>${sanitizeInput(sticker.storePhone)}</div>
          </div>
          <div class="dealer-info" style="text-align: right;">
            <div>Stock #: ${sanitizeInput(sticker.stockNumber)}</div>
            <div>Date In: ${sanitizeInput(sticker.purchaseDate)}</div>
          </div>
        </div>

        <div class="vehicle-info">
          ${sanitizeInput(sticker.year)} ${sanitizeInput(sticker.make)} ${sanitizeInput(sticker.model)} ${sanitizeInput(sticker.trim)}
        </div>

        <div class="details-grid">
          <div class="detail-item">
            <span class="label">VIN:</span> ${sanitizeInput(sticker.vin)}
          </div>
          <div class="detail-item">
            <span class="label">Mileage:</span> ${sanitizeInput(sticker.miles)}
          </div>
          <div class="detail-item">
            <span class="label">Transmission:</span> ${sanitizeInput(sticker.transmissionName)}
          </div>
          <div class="detail-item">
            <span class="label">Body:</span> ${sanitizeInput(sticker.bodyTypeName)}
          </div>
          <div class="detail-item">
            <span class="label">Ext. Color:</span> ${sanitizeInput(sticker.exteriorColorName)}
          </div>
          <div class="detail-item">
            <span class="label">Int. Color:</span> ${sanitizeInput(sticker.interiorColorName)}
          </div>
          <div class="detail-item">
            <span class="label">MPG City:</span> ${sanitizeInput(sticker.mpgCity)}
          </div>
          <div class="detail-item">
            <span class="label">MPG Highway:</span> ${sanitizeInput(sticker.mpgHighway)}
          </div>
        </div>

        <div style="margin: 15px 0;">
          <div style="font-size: 14px; font-weight: bold; margin-bottom: 8px;">Packages:</div>
          <div style="font-size: 12px; line-height: 1.4;">${formatPackages()}</div>
        </div>

        <div style="margin: 15px 0;">
          <div style="font-size: 14px; font-weight: bold; margin-bottom: 8px;">Features:</div>
          <div style="font-size: 12px; line-height: 1.4;">${formatOptions()}</div>
        </div>

        <div style="text-align: center; margin: 15px 0;">
          <div style="font-size: 16px; font-weight: bold;">Asking Price</div>
          <div style="font-size: 24px; font-weight: bold;">${sanitizeInput(sticker.msrp)}</div>
        </div>

        <div class="qr-codes">
          <div>
            <img class="qr-code" src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(sticker.vin || '')}" alt="VIN QR Code"/>
            <div class="qr-label">VIN</div>
          </div>
          ${sticker.vehicleLink ? `
            <div>
              <img class="qr-code" src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(sticker.vehicleLink)}" alt="URL QR Code"/>
              <div class="qr-label">Vehicle Link</div>
            </div>
          ` : ''}
          <div>
            <img src="${InventoryStickerPdf.carfaxLogo}" alt="Carfax Logo" style="height: 40px; margin-top: 20px;"/>
          </div>
        </div>
      </div>
    `;
  }
}

export default InventoryStickerPdf;
