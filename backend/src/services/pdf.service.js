const PDFDocument = require('pdfkit');

function buildPdfBuffer(buildContent) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4', autoFirstPage: true });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => {
      const buffer = Buffer.concat(chunks);
      if (!buffer.length || buffer.slice(0, 5).toString() !== '%PDF-') {
        reject(new Error('PDF generation produced an invalid document'));
        return;
      }
      resolve(buffer);
    });
    doc.on('error', reject);

    try {
      buildContent(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

function drawHeader(doc, reportTitle) {
  doc
    .fontSize(18)
    .fillColor('#1e3a5f')
    .text('TZW LTD', { align: 'center' });
  doc
    .fontSize(11)
    .fillColor('#4b5563')
    .text('Fire Extinguisher Management System', { align: 'center' });
  doc.moveDown(0.5);
  doc
    .fontSize(14)
    .fillColor('#111827')
    .text(reportTitle, { align: 'center' });
  doc.moveDown(0.3);
  doc
    .fontSize(9)
    .fillColor('#6b7280')
    .text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.moveDown(1.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e5e7eb').stroke();
  doc.moveDown(1);
}

function drawFooter(doc, inspectorName) {
  if (doc.y > doc.page.height - 120) {
    doc.addPage();
  }
  const bottom = doc.page.height - 80;
  doc
    .fontSize(9)
    .fillColor('#6b7280')
    .text(
      inspectorName ? `Prepared by: ${inspectorName}` : 'TZW LTD — Confidential',
      50,
      bottom,
      { align: 'center', width: 495, lineBreak: false }
    );
  doc.text('_________________________  Authorized Signature', 50, bottom + 20, {
    align: 'center',
    width: 495,
    lineBreak: false,
  });
}

async function generateInventoryPdf(extinguishers, generatedBy) {
  return buildPdfBuffer((doc) => {
    drawHeader(doc, 'Inventory Report');
    doc.fontSize(11).fillColor('#111827').text(`Total Assets: ${extinguishers.length}`);
    doc.moveDown(0.8);

    extinguishers.forEach((ext, i) => {
      if (doc.y > 700) doc.addPage();
      doc
        .fontSize(9)
        .fillColor('#374151')
        .text(
          `${i + 1}. ${ext.serialNumber} | ${ext.location} | ${ext.type} | ${ext.size} | ${ext.status} | Exp: ${new Date(ext.expiryDate).toLocaleDateString()}`
        );
    });

    drawFooter(doc, generatedBy);
  });
}

async function generateInspectionsPdf(inspections, generatedBy) {
  return buildPdfBuffer((doc) => {
    drawHeader(doc, 'Inspections Report');
    doc.fontSize(11).fillColor('#111827').text(`Total Inspections: ${inspections.length}`);
    doc.moveDown(0.8);

    inspections.forEach((insp, i) => {
      if (doc.y > 700) doc.addPage();
      const inspector = `${insp.inspector.firstName} ${insp.inspector.lastName}`;
      doc
        .fontSize(9)
        .fillColor('#374151')
        .text(
          `${i + 1}. ${insp.extinguisher.serialNumber} | Inspector: ${inspector} | ${new Date(insp.scheduledDate).toLocaleDateString()} | ${insp.status} | Result: ${insp.result || 'N/A'}`
        );
      if (insp.notes) {
        doc.fontSize(8).fillColor('#6b7280').text(`   Notes: ${insp.notes}`);
      }
    });

    drawFooter(doc, generatedBy);
  });
}

async function generateCompliancePdf({ expired, active, generatedBy }) {
  return buildPdfBuffer((doc) => {
    drawHeader(doc, 'Compliance Report');
    doc.fontSize(11).fillColor('#111827');
    doc.text(`Compliant Units: ${active.length}`);
    doc.text(`Non-Compliant (Expired): ${expired.length}`);
    doc.moveDown(0.8);

    if (expired.length) {
      doc.fontSize(10).fillColor('#b91c1c').text('Expired Extinguishers:');
      doc.moveDown(0.3);
      expired.forEach((ext, i) => {
        if (doc.y > 700) doc.addPage();
        doc
          .fontSize(9)
          .fillColor('#374151')
          .text(
            `${i + 1}. ${ext.serialNumber} | ${ext.location} | Expired: ${new Date(ext.expiryDate).toLocaleDateString()}`
          );
      });
    }

    drawFooter(doc, generatedBy);
  });
}

async function generateMaintenancePdf(logs, generatedBy) {
  return buildPdfBuffer((doc) => {
    drawHeader(doc, 'Maintenance Report');
    doc.fontSize(11).fillColor('#111827').text(`Total Activities: ${logs.length}`);
    doc.moveDown(0.8);

    logs.forEach((log, i) => {
      if (doc.y > 700) doc.addPage();
      const performer = `${log.performedBy.firstName} ${log.performedBy.lastName}`;
      doc
        .fontSize(9)
        .fillColor('#374151')
        .text(
          `${i + 1}. ${log.extinguisher.serialNumber} | ${log.actionTaken} | ${new Date(log.maintenanceDate).toLocaleDateString()} | By: ${performer}`
        );
    });

    drawFooter(doc, generatedBy);
  });
}

module.exports = {
  generateInventoryPdf,
  generateInspectionsPdf,
  generateCompliancePdf,
  generateMaintenancePdf,
};
