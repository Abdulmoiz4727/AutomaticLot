class InventoryStickerPdf {
  static generateHTML(stickerData) {
    return `
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            margin: 0;
          }
          .box {
            border: 1px solid #000;
            padding: 10px;
            margin-bottom: 10px;
            page-break-inside: avoid;
          }
          .column-container {
            display: flex;
            justify-content: space-between;
          }
          .column {
            width: 48%;
          }
          .text {
            font-size: 12px;
            margin-bottom: 5px;
            line-height: 1.2;
          }
          .header {
            font-weight: bold;
            margin-bottom: 8px;
          }
          img {
            width: 60px;
            height: 60px;
            margin: 5px 0;
          }
          .qr-container {
            margin: 10px 0;
          }
          @media print {
            .box {
              page-break-inside: avoid;
            }
            body {
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        ${stickerData.map(this.generateStickerHTML).join("")}
      </body>
      </html>
    `;
  }

  static generateStickerHTML(sticker) {
    return `
      <div class="box">
        <div class="column-container">
          <div class="column">
            <p class="text header">Store Information</p>
            <p class="text">${sticker.storeAddress || 'N/A'}</p>
            <p class="text">${sticker.storeName || "Store Name"}</p>
            <p class="text">${sticker.storeCity || 'N/A'}</p>
            <p class="text">Open Ro: ${sticker.openRo || 'N/A'}</p>
            <p class="text">Close Ro: ${sticker.closeRo || 'N/A'}</p>
          </div>
          <div class="column">
            <p class="text header">Vehicle Information</p>
            <div class="qr-container">
              <p class="text">VIN</p>
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${sticker.vin}" alt="VIN QR Code"/>
            </div>
            ${sticker.vehicleLink ? `
              <div class="qr-container">
                <p class="text">URL</p>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${sticker.vehicleLink}" alt="URL QR Code"/>
              </div>
            ` : ''}
            <p class="text">Mileage: ${sticker.mileage || "N/A"}</p>
            <p class="text">Vehicle: ${sticker.make || ''} ${sticker.model || ''} ${sticker.year || ''} ${sticker.trim || ''}</p>
            <p class="text">VIN: ${sticker.vin || 'N/A'}</p>
          </div>
        </div>
      </div>
    `;
  }

  // Helper method to sanitize data
  static sanitizeInput(text) {
    if (!text) return '';
    return text.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

export default InventoryStickerPdf;
  