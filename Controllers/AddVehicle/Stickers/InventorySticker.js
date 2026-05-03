
const sanitize = (text) => {
  if (!text) return "N/A";
  // Simple sanitization: replace HTML special chars. Adjust as needed.
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const InventorySticker = (data) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 15px;
            background-color: white;
          }
          .sticker-container {
            width: 100%;
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
            box-sizing: border-box;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #e0e0e0;
          }
          .dealer-info {
            flex: 1;
          }
          .dealer-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .dealer-address {
            font-size: 14px;
            color: #666;
            margin-bottom: 3px;
          }
          .qr-block {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-left: 15px;
            margin-right:15px;
          }
          .qr-label {
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .qr-code {
            width: 80px;
            height: 80px;
          }
          .vehicle-info {
            font-size: 14px;
            color: #333;
            margin: 10px 0;
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-top: 15px;
          }
          .info-item {
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 12px;
          }
          .info-label {
            color: #666;
            font-size: 14px;
            margin-bottom: 4px;
          }
          .info-value {
            font-size: 16px;
            font-weight: 500;
            color: #333;
          }
          .bottom-qr {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
          }
            .vehicle-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 10px 0;
}
.vehicle-info-left {
  flex: 1;
}

        </style>
      </head>
      <body>
        <div class="sticker-container">
          <!-- Top Section -->
          <div class="header">
            <div class="dealer-info">
              <div class="dealer-name">${sanitize(
                data.storeName || "Used Imports Auto-Roswell"
              )}</div>
              <div class="dealer-address">${sanitize(
                data.storeAddress || "442 S Atlanta St"
              )}</div>
              <div class="dealer-address">${sanitize(
                data.storeCity || "Roswell"
              )}</div>
              <div class="dealer-address">Open Ro : ${sanitize(
                data.openRo || "N/A"
              )}</div>
              <div class="dealer-address">Close Ro : ${sanitize(
                data.closeRo || "N/A"
              )}</div>
            </div>

            <!-- QR Code Block -->
            <div class="qr-block">
              <div class="qr-label">VIN</div>
              <img 
                src="https://api.qrserver.com/v1/create-qr-code/?size=70x70&data=${encodeURIComponent(
                  `${data.vin || ""}`
                )}"
                class="qr-code"
                alt="QR Code"
              />
            </div>
          </div>

         <!-- Vehicle Info + URL QR side by side -->
<div class="vehicle-info-row">
  <div class="vehicle-info-left">
    <div class="vehicle-info">
      Mileage : ${sanitize(data.mileage || "N/A")}
    </div>
    <div class="vehicle-info">
      ${sanitize(data.year || "")} ${sanitize(data.make || "")} ${sanitize(
  data.model || ""
)} ${sanitize(data.trim || "")}
    </div>
  </div>

  <!-- URL QR Code Block -->
  <div class="qr-block">
    <div class="qr-label">URL</div>
    <img 
      src="https://api.qrserver.com/v1/create-qr-code/?size=70x70&data=${encodeURIComponent(
        `${data.vehicleLink || ""}`
      )}"
      class="qr-code"
      alt="QR Code"
    />
  </div>
</div>


          <!-- Info Grid -->
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">VIN</div>
              <div class="info-value">${sanitize(data.vin || "")}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Stock #</div>
              <div class="info-value">${sanitize(data.stockNumber || "N/A")}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Mileage</div>
              <div class="info-value">${sanitize(data.mileage || "N/A")}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Transmission</div>
              <div class="info-value">${sanitize(
                data.transmissionName || "Automatic"
              )}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Exterior Color</div>
              <div class="info-value">${sanitize(
                data.exteriorColorName || "N/A"
              )}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Interior Color</div>
              <div class="info-value">${sanitize(
                data.interiorColorName || "N/A"
              )}</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
};

export default InventorySticker;
