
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
const formatPrice = (price) => {
  if (!price) return "Call for Price";
  const numPrice =
    typeof price === "string" ? parseFloat(price.replace(/[$,]/g, "")) : price;
  return `$${numPrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const WindowSticker = (data) => {
    const categories = [
      { id: 1, name: "Interior" },
      { id: 2, name: "Exterior" },
      { id: 3, name: "Mechanical" },
      { id: 5, name: "Safety" },
      { id: 6, name: "Comfort & Convenience" },
      { id: 7, name: "Technology" },
      { id: 8, name: "Tires & Wheels" },
      { id: null, name: "Other" },
    ];

    const groupFeaturesByCategory = (features) => {
      const grouped = {};
      features.forEach((item) => {
        if (!grouped[item.categoryID_1]) {
          grouped[item.categoryID_1] = [];
        }
        grouped[item.categoryID_1].push(item.optionName);
      });
      return grouped;
    };

    const formatFeatures = (features) => {
      if (!features || !Array.isArray(features)) return "";
      const left = [],
        right = [];
      features.forEach((feature, idx) => {
        const html = `<div class="feature-item">• ${sanitize(feature)}</div>`;
        if (idx % 2 === 0) left.push(html);
        else right.push(html);
      });
      return `
      <div class="features-grid">
        <div class="features-col">${left.join("")}</div>
        <div class="features-col">${right.join("")}</div>
      </div>
    `;
    };

    const renderGroupedFeatures = (features) => {
      const grouped = groupFeaturesByCategory(features);
      return categories
        .map((cat) => {
          if (!grouped[cat.id]) return "";
          return `
        <div class="features-section">
          <div class="features-title">${sanitize(cat.name)}</div>
          ${formatFeatures(grouped[cat.id])}
        </div>
        `;
        })
        .join("");
    };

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
        .sticker {
          width: 8.5in;
          min-height: 11in;
          padding: 24px;
          box-sizing: border-box;
          border: 2px solid #333;
        }
        .header {
          text-align: center;
          margin-bottom: 24px;
        }
        .dealer-name {
          font-size: 26px;
          font-weight: bold;
        }
        .dealer-contact {
          font-size: 14px;
          margin-top: 4px;
          color: #444;
        }

        .vehicle-section {
          display: flex;
          gap: 20px;
          margin-bottom: 24px;
        }
        .left-block {
          flex: 1;
        }
        .right-block {
          flex: 1;
        }
        .qr-vin {
          display: flex;
          align-items: center;
        }
        .vin-text {
          margin-right: 16px;
          font-size: 14px;
        }
        .vehicle-title {
          font-size: 22px;
          font-weight: bold;
          margin: 16px 0 12px 0;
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

        .features-section {
          margin-bottom: 20px;
        }
        .features-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .features-grid {
          display: flex;
          gap: 24px;
        }
        .features-col {
          flex: 1;
        }
        .feature-item {
          margin-bottom: 6px;
          font-size: 14px;
        }

        .price-footer {
          margin-top: 40px;
          padding: 16px;
          border-top: 2px solid #333;
          text-align: center;
        }
        .price-label {
          font-size: 18px;
          font-weight: 500;
          color: #555;
        }
        .price-value {
          font-size: 34px;
          font-weight: bold;
          color: #B12704;
        }
      </style>
    </head>
    <body>
      <div class="sticker">
        <div class="header">
  <div class="dealer-name">${sanitize(data.storeName || "")}</div>
  <div class="dealer-contact">
    ${sanitize(data.storeAddress || "")}, 
    ${sanitize(data.storeCity || "")}, 
    ${sanitize(data.storeState || "")} 
    ${sanitize(data.storeZip || "")}
  </div>
  <div class="dealer-contact">
    Phone: ${sanitize(data.storePhone || "")}
  </div>
  <div class="dealer-contact">
    Website: <a href="${sanitize(data.storeWebsite || "#")}" target="_blank">
      ${sanitize(data.storeWebsite || "")}
    </a>
  </div>
</div>
        <div class="vehicle-section">
          <div class="left-block">
            <div class="qr-vin">
             
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                  data.vehicleLink || ""
                )}"
                alt="QR Code"
                width="100"
                height="100"
              />
            </div>
            <div class="vehicle-title">
              ${sanitize(data.year || "")} ${sanitize(
      data.make || ""
    )} ${sanitize(data.model || "")}
            </div>
            <div class="info-grid">
             <div class="info-label">VIN:</div>
            <div class="info-value"><strong>${sanitize(
              data.vin || ""
            )}</strong></div>
              <div class="info-label">Mileage:</div><div class="info-value">${sanitize(
                data.mileage || ""
              )}</div>
              <div class="info-label">Transmission:</div><div class="info-value">${sanitize(
                data.transmissionName || ""
              )}</div>
              <div class="info-label">Body Type:</div><div class="info-value">${sanitize(
                data.bodyTypeName || ""
              )}</div>
              <div class="info-label">Exterior Color:</div><div class="info-value">${sanitize(
                data.exteriorColorName || ""
              )}</div>
              <div class="info-label">Interior Color:</div><div class="info-value">${sanitize(
                data.interiorColorName || ""
              )}</div>
            </div>
          </div>
          <div class="right-block">
            ${renderGroupedFeatures(data.thirdPartyOptions || [])}
          </div>
        </div>
        <div class="price-footer">
          <div class="price-label">Asking Price</div>
          <div class="price-value">${formatPrice(
            data.internetPrice || data.price || ""
          )}</div>
        </div>
      </div>
    </body>
  </html>
  `;
  };

  export default WindowSticker;