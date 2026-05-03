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

const KeySticker = (data) => {
    return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          color: #222;
        }
        .sticker-container {
          border: 1px solid black;   /* ✅ Black border */
          padding: 20px;
          margin: 20px;
          width: fit-content;
        }
        .info-grid {
          display: grid;
          grid-template-columns: auto 1fr;
          row-gap: 6px;
          column-gap: 12px;
        }
        .info-label {
          font-weight: 500;
          color: #555;
        }
        .info-value {
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="sticker-container">
        <div class="info-grid">
          <div class="info-label">Year:</div>
          <div class="info-value"><strong>${sanitize(
            data.year || ""
          )}</strong></div>

          <div class="info-label">Make:</div>
          <div class="info-value">${sanitize(data.make || "")}</div>

          <div class="info-label">Model:</div>
          <div class="info-value">${sanitize(data.model || "")}</div>

          <div class="info-label">Color:</div>
          <div class="info-value">${sanitize(
            data.exteriorColorName || ""
          )}</div>

          <div class="info-label">Miles:</div>
          <div class="info-value">${sanitize(data.miles || "")}</div>

          <div class="info-label">StockNo:</div>
          <div class="info-value">${sanitize(data.stockNo || "")}</div>

          <div class="info-label">City:</div>
          <div class="info-value">${sanitize(data.storeCity || "")}</div>

          <div class="info-label">Condition:</div>
          <div class="info-value">${sanitize(
            data.miles > 5000 ? "Used" : "New"
          )}</div>
        </div>
      </div>
    </body>
  </html>
  `;
  };

   export default KeySticker;