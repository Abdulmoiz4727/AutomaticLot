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
const BuyerGuideSticker = (data, warranty) => {
  console.log("✅ WindowSticker.js loaded");
  console.log("Warranty Data in WindowSticker.js =>", warranty);
  console.log("warranty.warranty =>", warranty?.warranty);
  console.log("warranty.nonDealerWarranty =>", warranty?.nonDealerWarranty);
  // Assuming 'data' contains fields like: make, model, year, vin
  // Assuming 'warranty' contains fields like: warrantyType (1=AS IS, 2=DEALER),
  // warranty (1=MANUFACTURER, 2=LIMITED), systemsCovered, duration,
  // laborCoverage, partsCoverage, contract (1=Available), nonDealerWarranty (boolean)

  const isAsIs = Number(warranty?.warranty) === 1; // AS IS
  const isDealerWarranty = Number(warranty?.warranty) === 2; // DEALER WARRANTY

  // Inside dealer warranty, decide if Full or Limited
  const isFullWarranty =
    isDealerWarranty && Number(warranty?.warrantyType) === 1;
  const isLimitedWarranty = isDealerWarranty && Number(warranty?.warranty) === 4;
    // isDealerWarranty && Number(warranty?.warranty) === 2;

  const nonDelaerWarranty1 = Number(warranty?.nonDealerWarranty) === 1;
  const nonDelaerWarranty2 = Number(warranty?.nonDealerWarranty) === 2;
  const nonDelaerWarranty3 = Number(warranty?.nonDealerWarranty) === 3;

  const isServiceContractAvailable = Number(warranty?.contract) === 1;

  // QR Data - Example: link to dealer website or specific vehicle page
  const qrData = `${sanitize(
  `1||${data.storeId || ""}||${data.id || ""}||${data.vin || ""}`
)}`;

  return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 15px; font-size: 10px; line-height: 1.4; color: #000; }
            .guide-container { border: 2px solid #000; padding: 15px; }
            .header { text-align: center; margin-bottom: 10px; }
            .title { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
            .important-notice { font-weight: bold; margin-bottom: 15px; font-size: 9px; }
            .vehicle-info-box { border: 1px solid #000; padding: 5px; margin-bottom: 15px; display: grid; grid-template-columns: repeat(4, 1fr); }
            .vehicle-info-box div { text-align: center; }
            .info-label { font-size: 8px; display: block; text-transform: uppercase; }
            .info-value { font-weight: bold; font-size: 11px; }
            .section-title { font-weight: bold; margin: 15px 0 5px 0; font-size: 11px; }
            .bottom-title { font-weight: bold; margin: 13px 0 5px 0; font-size: 11px; }
           .warranty-section {
    border: 1px solid #000;
    padding: 10px;
    margin-bottom: 10px;
    position: relative;
    display: flex;
    justify-content: space-between; /* text left, QR right */
    align-items: flex-start;
  }
  .warranty-section::before {
    content: '';
    display: inline-block;
    width: 18px;
    height: 18px;
    border: 1px solid #000;
    margin-right: 10px;
    vertical-align: middle;
    position: absolute;
    left: 10px;
    top: 10px;
  }
  .warranty-section.checked::after {
     content: '\\2714'; /* Checkmark character */
    position: absolute;
    left: 13px;
    top: 10px;
    font-size: 16px;
    font-weight: bold;
  }
  .warranty-content {
    padding-left: 35px;
    flex: 1; /* take remaining space */
  }
  .qr-code-inline img {
    width: 60px;
    height: 60px;
  }
            .warranty-content { padding-left: 35px; }
            .warranty-heading { font-weight: bold; font-size: 12px; margin-bottom: 5px; }
            .warranty-subheading { font-weight: bold; font-size: 10px; margin-bottom: 5px; }

  .limited-warranty-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px 25px;
  margin-top: 10px;
  font-size: 9px;
  position: relative;
  left: -70px; /* moves whole block left */
}
.details-label {
  font-weight: bold;
  display: block;
  margin-bottom: 2px;
}/* SYSTEMS COVERED section alignment */
.systems-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.systems-section .subline {
  margin-left: 0;
  text-indent: 10px; /* small indentation for sub lines */
  line-height: 1.3;
}

/* DURATION section alignment */
.duration-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.duration-section .subline {
  margin-left: 0;
  text-indent: 10px;
  line-height: 1.3;
}

.fill-in { 
    border-bottom: 1px solid #000; 
    display: inline-block; 
    min-width: 100px; 
    text-align: center; 
}
            .service-contract-section { margin-top: 10px; font-size: 10px; }
            .qr-code-bottom { position: absolute; right: 15px; bottom: 15px; }
            .qr-code-bottom img { width: 70px; height: 70px; }
            .non-dealer-section { margin-top: 10px; font-size: 10px; padding-left: 35px; position: relative; }
             .non-dealer-section::before { /* Checkbox simulation */
              content: '';
              display: inline-block;
              width: 15px;
              height: 15px;
              border: 1px solid #000;
              margin-right: 10px;
              vertical-align: middle;
              position: absolute;
              left: 10px;
              top: 2px;
            }
            .non-dealer-section.checked::after { /* Check mark */
                content: '\\2714'; /* Checkmark character */
                position: absolute;
                left: 12px; 
                top: 1px;
                font-size: 12px;
                font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="guide-container">
            <div class="header">
              <div class="title">BUYERS GUIDE</div>
              <div class="important-notice">
                IMPORTANT: Spoken promises are difficult to enforce. Ask the dealer to put all promises in writing. Keep this form.
              </div>
            </div>
            <div class="vehicle-info-box">
              <div><span class="info-value">${sanitize(
                data.make
              )}</span><span class="info-label">Make</span></div>
              <div><span class="info-value">${sanitize(
                data.model
              )}</span><span class="info-label">Model</span></div>
              <div><span class="info-value">${sanitize(
                data.year
              )}</span><span class="info-label">Year</span></div>
              <div><span class="info-value">${sanitize(
                data.vin
              )}</span><span class="info-label">VIN</span></div>
            </div>

            <div class="section-title">WARRANTIES FOR THIS VEHICLE:</div>

            <div class="warranty-section ${isAsIs ? "checked" : ""}">
              <div class="warranty-content">
                <div class="warranty-heading">AS IS - NO DEALER WARRANTY</div>
                THE DEALER DOES NOT PROVIDE A WARRANTY FOR ANY REPAIRS AFTER SALE.
              </div>
              <div class="qr-code-inline">
    <img src="https://api.qrserver.com/v1/create-qr-code/?size=70x70&data=${encodeURIComponent(
      qrData
    )}" alt="QR Code"/>
  </div>
            </div>

            <div class="warranty-section ${isDealerWarranty ? "checked" : ""}">
              <div class="warranty-content">
                <div class="warranty-heading">DEALER WARRANTY</div>
                <div class="non-dealer-section ${
                  isFullWarranty ? "checked" : ""
                }" style="margin-bottom: 10px;">
                    FULL WARRANTY.
                </div>
                 <div class="non-dealer-section ${
                   isLimitedWarranty ? "checked" : ""
                 }">
                   LIMITED WARRANTY. The dealer will pay <span class="fill-in">${sanitize(
                     warranty?.laborCoverage || "__"
                   )}%</span> of the labour and <span class="fill-in">${sanitize(
    warranty?.partsCoverage || "__"
  )}%</span> of the parts for the covered systems that fail during the warranty period. Ask the dealer for a copy of the warranty, and for any documents that explain warranty coverage, exclusions, and the dealer's repair obligations. Under state law, "implied warranties" may give you additional rights.
                    <div class="limited-warranty-details">
                      <div><span class="details-label">SYSTEMS COVERED:</span> <span class="fill-in">${sanitize(
                        warranty?.systemsCovered || "____________"
                      )}</span></div>
                      <div><span class="details-label">DURATION:</span> <span class="fill-in">${sanitize(
                        warranty?.duration || "____________"
                      )}</span></div>
                    </div>
                 </div>
              </div>
            </div>
            
            <div class="section-title">NON-DEALER WARRANTIES FOR THIS VEHICLE:</div>
         

<div class="non-dealer-section ${nonDelaerWarranty1 ? "checked" : ""}">
  MANUFACTURER'S WARRANTY STILL APPLIES. The manufacturer's original warranty has not expired on some components of the vehicle.
</div>

<div class="non-dealer-section ${
    nonDelaerWarranty2 ? "checked" : ""
  }" style="margin-top: 5px;">
  MANUFACTURER'S USED VEHICLE WARRANTY APPLIES.
</div>

<div class="non-dealer-section ${
    nonDelaerWarranty3 ? "checked" : ""
  }" style="margin-top: 5px;">
  OTHER NON-DEALER WARRANTY APPLIES.
</div>

<div style="margin-top: 16px; font-size: 10px; line-height: 1.4;">Ask the dealer for a copy of the warranty document and an explanation of warranty coverage, exclusions, and
repair obligations.</div>

<hr style="border: 0; border-top: 1px solid #000; margin: 10px 0;" />
            <div class="non-dealer-section ${
              isServiceContractAvailable ? "checked" : ""
            }" style="margin-top: 5px;">
                SERVICE CONTRACT. A service contract is available at an extra charge on this vehicle. Ask for details as to coverage, deductible, price, and exclusions. If you buy a service contract within 90 days of the time of sale, state law "implied warranties" may give you additional rights.
            </div>

            <hr style="border: 0; border-top: 1px solid #000; margin: 10px 0;" />
<div class="bottom-title">ASK THE DEALER IF YOUR MECHANIC CAN INSPECT THE VEHICLE ON OR OFF THE LOT.</div>
<div style="margin-top: 10px; font-size: 10px; line-height: 1.4;">
  <b>OBTAIN A VEHICLE HISTORY REPORT AND CHECK FOR OPEN SAFETY RECALLS.</b> 
  For information on how to obtain a vehicle history report, visit ftc.gov/usedcars. 
  To check for open safety recalls, visit safercar.gov. 
  You will need the <b>VEHICLE IDENTIFICATION NUMBER (VIN)</b> shown above to make the best use of the resources on these sites.
</div>

<div class="bottom-title">SEE OTHER SIDE for important additional information, including a list of major defects that may occur in
used motor vehicles.</div>

<div class="bottom-title">Si el concesionario gestiona la venta en español, pídale una copia de la Guía del Comprador en español.</div>

           
          </div>
        </body>
      </html>
    `;
};

export default BuyerGuideSticker;
