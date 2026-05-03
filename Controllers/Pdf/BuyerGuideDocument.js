class BuyerGuideDocument {
  static generateHTML(stickerData, answers = {}, warranty = {}) {
    return `
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            margin: 0;
          }
          .page {
            border: 1px solid #000;
            padding: 20px;
            margin-bottom: 20px;
            page-break-after: always;
          }
          .header {
            border-bottom: 1px solid #000;
            padding: 10px 0;
            text-align: center;
          }
          .title {
            font-size: 30px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .subtitle {
            font-size: 10px;
            margin: 4px 0;
          }
          .bold {
            font-weight: bold;
          }
          .vehicle-info {
            display: flex;
            justify-content: space-between;
            border-bottom: 1px solid #000;
            padding: 10px 0;
          }
          .vehicle-info-labels {
            display: flex;
            justify-content: space-between;
            padding: 5px;
          }
          .info-column {
            flex: 1;
            font-size: 12px;
          }
          .info-column.right {
            text-align: right;
          }
          .info-column.center {
            text-align: center;
          }
          .section-title {
            font-size: 12px;
            font-weight: bold;
            border-bottom: 2px solid #000;
            padding: 5px;
            margin: 10px 0;
          }
          .warranty-option {
            display: flex;
            align-items: flex-start;
            margin: 10px 0;
          }
          .checkbox {
            width: 20px;
            height: 20px;
            border: 2px solid #000;
            margin-right: 10px;
            position: relative;
          }
          .checkbox.checked::after {
            content: '';
            position: absolute;
            top: 3px;
            left: 3px;
            width: 16px;
            height: 8px;
            border-left: 3px solid #000;
            border-bottom: 3px solid #000;
            transform: rotate(-45deg);
          }
          .checkbox.small {
            width: 10px;
            height: 10px;
            border-width: 1px;
          }
          .checkbox.small.checked::after {
            width: 8px;
            height: 4px;
            border-width: 2px;
          }
          .warranty-text {
            flex: 1;
          }
          .qr-container {
            text-align: right;
            margin-top: 20px;
          }
          .qr-code {
            width: 80px;
            height: 80px;
          }
          .footer {
            margin-top: 20px;
            border-top: 1px solid #000;
            padding-top: 10px;
          }
        </style>
      </head>
      <body>
        ${stickerData.map(sticker => this.generatePageHTML(sticker, answers[sticker.id], warranty)).join('')}
      </body>
      </html>
    `;
  }

  static generatePageHTML(sticker, answers = [], warranty = {}) {
    return `
      <div class="page">
        <div class="header">
          <div class="title">BUYERS GUIDE</div>
          <div class="subtitle">
            <span class="bold">IMPORTANT:</span> Spoken promises are difficult to enforce. Ask the dealer to put all promises in writing. Keep this form.
          </div>
        </div>

        <div class="vehicle-info">
          <div class="info-column">${sticker.make || ''}</div>
          <div class="info-column center">${sticker.model || ''}</div>
          <div class="info-column center">${sticker.year || ''}</div>
          <div class="info-column right">${sticker.vin || ''}</div>
        </div>
        <div class="vehicle-info-labels">
          <div class="info-column">VEHICLE MAKE</div>
          <div class="info-column center">MODEL</div>
          <div class="info-column center">YEAR</div>
          <div class="info-column right">VIN</div>
        </div>

        <div class="section-title">WARRANTIES FOR THIS VEHICLE:</div>
        
        <div class="warranty-option">
          <div class="checkbox ${warranty.warranty === 1 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            <div style="font-size: 24px; font-weight: bold;">AS IS - NO DEALER WARRANTY</div>
            <div style="border-bottom: 1px dashed #000;">THE DEALER DOES NOT PROVIDE A WARRANTY FOR ANY REPAIRS AFTER SALE.</div>
          </div>
        </div>

        <div class="warranty-option">
          <div class="checkbox ${warranty.warranty === 2 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            <div style="font-size: 24px; font-weight: bold;">DEALER WARRANTY</div>
          </div>
        </div>

        <div class="warranty-option" style="margin-left: 30px;">
          <div class="checkbox small ${Number(warranty.warrantyType) === 1 ? 'checked' : ''}"></div>
          <div class="warranty-text">FULL WARRANTY.</div>
        </div>

        <div class="warranty-option" style="margin-left: 30px;">
          <div class="checkbox small ${Number(warranty.warrantyType) === 2 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            <div>LIMITED WARRANTY.</div>
            ${Number(warranty.warrantyType) === 2 ? `
              <div style="margin-top: 10px;">
                The dealer will pay <span style="text-decoration: underline; padding: 0 10px;">${warranty.laborCoverage || '_'}%</span> of the labor and
                <span style="text-decoration: underline; padding: 0 10px;">${warranty.partsCoverage || '_'}%</span> of the parts for the covered systems that fail during the warranty period.
              </div>
              ${warranty.systemsCovered ? `
                <div style="margin-top: 10px;">
                  <strong>Systems covered:</strong> ${warranty.systemsCovered}
                </div>
              ` : ''}
              ${warranty.duration ? `
                <div style="margin-top: 10px;">
                  <strong>Duration:</strong> ${warranty.duration}
                </div>
              ` : ''}
              <div style="margin-top: 10px;">
                Ask the dealer for a copy of the warranty, and for any documents that explain warranty coverage, exclusions, and the dealer's repair obligations.
                Implied warranties under your state's laws may give you additional rights.
              </div>
            ` : ''}
          </div>
        </div>

        <div style="display: flex; margin-top: 20px;">
          <div style="flex: 1;">
            ${answers?.map(row => `
              <div style="margin-bottom: 10px;">
                <div style="font-weight: bold;">${row.question}</div>
                <div>${row.answer}</div>
              </div>
            `).join('') || ''}
          </div>
          <div class="qr-container">
            ${sticker.vehicleLink || sticker.vin 
              ? `<img class="qr-code" src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${
                  encodeURIComponent(sticker.vin + " " + sticker.year + " " + sticker.make + " " + sticker.model)
                }" alt="Vehicle QR Code"/>`
              : ''
            }
          </div>
        </div>

        <div class="section-title">NON-DEALER WARRANTIES FOR THIS VEHICLE:</div>

        <div class="warranty-option">
          <div class="checkbox small ${warranty.nonDealerWarranty === 1 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            MANUFACTURER'S WARRANTY STILL APPLIES. The manufacturer's original warranty has not expired on some components of the vehicle.
          </div>
        </div>

        <div class="warranty-option">
          <div class="checkbox small ${warranty.nonDealerWarranty === 2 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            MANUFACTURER'S USED VEHICLE WARRANTY APPLIES.
          </div>
        </div>

        <div class="warranty-option">
          <div class="checkbox small ${warranty.nonDealerWarranty === 3 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            OTHER USED VEHICLE WARRANTY APPLIES.
          </div>
        </div>

        <div style="border-bottom: 1px solid #000; padding: 10px 0;">
          Ask the dealer for a copy of the warranty document and an explanation of warranty coverage, exclusions, and repair obligations.
        </div>

        <div class="warranty-option">
          <div class="checkbox small ${warranty.contract === 1 ? 'checked' : ''}"></div>
          <div class="warranty-text">
            SERVICE CONTRACT. A service contract on this vehicle is available for an extra charge. Ask for details about coverage,
            deductible, price, and exclusions. If you buy a service contract within 90 days of your purchase of this vehicle,
            implied warranties under your state's laws may give you additional rights.
          </div>
        </div>

        <div class="footer">
          <div class="bold">ASK THE DEALER IF YOUR MECHANIC CAN INSPECT THE VEHICLE ON OR OFF THE LOT.</div>
          <div style="margin: 10px 0;">
            <span class="bold">OBTAIN A VEHICLE HISTORY REPORT AND CHECK FOR OPEN SAFETY RECALLS.</span>
            For information on how to obtain a vehicle history report, visit ftc.gov/usedcars. To check for open safety recalls,
            visit safercar.gov. You will need the vehicle identification number (VIN) shown above to make the best use of the
            resources on these sites.
          </div>
          <div class="bold">
            SEE OTHER SIDE for important additional information, including a list of major defects that may occur in used motor vehicles.
          </div>
          <div class="bold" style="margin-top: 10px;">
            Si el concesionario gestiona la venta en español, pídale una copia de la Guía del Comprador en español.
          </div>
        </div>
      </div>
    `;
  }
}

export default BuyerGuideDocument; 