const PDFDocument = require('pdfkit');

/**
 * Common PDF Header
 */
const drawHeader = (doc, title, docId) => {
  // Brand color banner top
  doc.rect(0, 0, doc.page.width, 10).fill('#1e3a8a');

  // Society Logo/Name
  doc.fontSize(20).fillColor('#0f172a').text('GREENWOOD HEIGHTS', 50, 40, { bold: true });
  doc.fontSize(10).fillColor('#64748b').text('Premium Residential Community & Society Management', 50, 65);
  doc.text('Greenwood Road, Sector 45, Bengaluru - 560102 | support@greenwood.com', 50, 78);

  // Document Badge
  doc.fontSize(14).fillColor('#1e3a8a').text(title.toUpperCase(), 350, 40, { align: 'right' });
  doc.fontSize(9).fillColor('#64748b').text(`Doc ID: ${docId}`, 350, 60, { align: 'right' });
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 350, 73, { align: 'right' });

  // Divider Line
  doc.moveTo(50, 100).lineTo(doc.page.width - 50, 100).strokeColor('#cbd5e1').lineWidth(1).stroke();
};

/**
 * Common PDF Footer
 */
const drawFooter = (doc) => {
  const bottom = doc.page.height - 50;
  doc.moveTo(50, bottom - 10).lineTo(doc.page.width - 50, bottom - 10).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
  doc.fontSize(8).fillColor('#94a3b8').text('This is a computer-generated document from Greenwood Heights Apartment Management System. No physical signature is required.', 50, bottom, { align: 'center', width: doc.page.width - 100 });
};

/**
 * Helper to draw Key-Value rows
 */
const drawKeyValueRow = (doc, label, value, y, labelWidth = 140) => {
  doc.fontSize(10).fillColor('#64748b').text(label, 50, y, { width: labelWidth });
  doc.fontSize(10).fillColor('#0f172a').text(value || 'N/A', 50 + labelWidth, y, { bold: true });
  return y + 20;
};

/**
 * Generate Complaint Completion PDF
 */
const generateComplaintPDF = (complaint, writeStream) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(writeStream);

  drawHeader(doc, 'Complaint Resolution Report', complaint.complaint_number);

  let y = 120;

  // Status banner
  const isResolved = complaint.status === 'Resolved' || complaint.status === 'Closed';
  doc.rect(50, y, doc.page.width - 100, 32).fill(isResolved ? '#ecfdf5' : '#eff6ff');
  doc.fontSize(12).fillColor(isResolved ? '#059669' : '#2563eb')
     .text(`TICKET STATUS: ${complaint.status.toUpperCase()}`, 65, y + 10, { bold: true });

  y += 50;

  // Section 1: Ticket Information
  doc.fontSize(12).fillColor('#1e3a8a').text('1. TICKET & RESIDENT INFORMATION', 50, y, { bold: true });
  y += 18;
  doc.moveTo(50, y).lineTo(250, y).strokeColor('#2563eb').lineWidth(1.5).stroke();
  y += 12;

  y = drawKeyValueRow(doc, 'Ticket Number:', complaint.complaint_number, y);
  y = drawKeyValueRow(doc, 'Category:', complaint.category, y);
  y = drawKeyValueRow(doc, 'Priority Level:', complaint.priority, y);
  y = drawKeyValueRow(doc, 'Resident Name:', complaint.full_name, y);
  y = drawKeyValueRow(doc, 'Apartment Unit:', `${complaint.apartment_number} (${complaint.building_block})`, y);
  y = drawKeyValueRow(doc, 'Contact Phone:', complaint.phone || 'N/A', y);
  y = drawKeyValueRow(doc, 'Reported Date:', new Date(complaint.created_at).toLocaleString('en-IN'), y);

  y += 15;

  // Section 2: Issue Description
  doc.fontSize(12).fillColor('#1e3a8a').text('2. ISSUE DESCRIPTION', 50, y, { bold: true });
  y += 18;
  doc.moveTo(50, y).lineTo(200, y).strokeColor('#2563eb').lineWidth(1.5).stroke();
  y += 12;

  doc.fontSize(10).fillColor('#0f172a').text(complaint.title, 50, y, { bold: true });
  y += 16;
  doc.fontSize(9).fillColor('#475569').text(complaint.description, 50, y, { width: doc.page.width - 100, align: 'justify' });
  y += 45;

  // Section 3: Resolution & Technical Sign-off
  doc.fontSize(12).fillColor('#1e3a8a').text('3. RESOLUTION & SIGN-OFF DETAILS', 50, y, { bold: true });
  y += 18;
  doc.moveTo(50, y).lineTo(260, y).strokeColor('#2563eb').lineWidth(1.5).stroke();
  y += 12;

  y = drawKeyValueRow(doc, 'Assigned Technician:', complaint.assigned_staff || 'Maintenance Desk', y);
  y = drawKeyValueRow(doc, 'Completion Timestamp:', complaint.resolved_at ? new Date(complaint.resolved_at).toLocaleString('en-IN') : 'N/A', y);
  y = drawKeyValueRow(doc, 'Admin Remarks:', complaint.admin_remarks || 'Inspection verified by facility admin.', y);
  
  if (complaint.resolution_details) {
    y = drawKeyValueRow(doc, 'Action Taken:', complaint.resolution_details, y);
  }

  y += 30;

  // Stamp / Verification Box
  doc.rect(doc.page.width - 220, y, 170, 60).strokeColor('#94a3b8').lineWidth(1).stroke();
  doc.fontSize(9).fillColor('#64748b').text('FACILITY SUPERVISOR', doc.page.width - 210, y + 10);
  doc.fontSize(10).fillColor('#059669').text('VERIFIED & CLOSED', doc.page.width - 210, y + 26, { bold: true });
  doc.fontSize(8).fillColor('#94a3b8').text('Greenwood Society Office', doc.page.width - 210, y + 42);

  drawFooter(doc);
  doc.end();
};

/**
 * Generate Amenity Booking Pass / Invoice PDF
 */
const generateBookingInvoicePDF = (booking, writeStream) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(writeStream);

  drawHeader(doc, 'Amenity Booking Confirmation', booking.booking_number);

  let y = 120;

  // Confirmation banner
  doc.rect(50, y, doc.page.width - 100, 32).fill('#f0fdf4');
  doc.fontSize(12).fillColor('#16a34a')
     .text(`RESERVATION CONFIRMED • ${booking.status.toUpperCase()}`, 65, y + 10, { bold: true });

  y += 50;

  doc.fontSize(12).fillColor('#1e3a8a').text('RESERVATION DETAILS', 50, y, { bold: true });
  y += 18;
  doc.moveTo(50, y).lineTo(220, y).strokeColor('#2563eb').lineWidth(1.5).stroke();
  y += 12;

  y = drawKeyValueRow(doc, 'Booking Reference:', booking.booking_number, y);
  y = drawKeyValueRow(doc, 'Amenity Name:', booking.amenity_name, y);
  y = drawKeyValueRow(doc, 'Scheduled Date:', booking.booking_date, y);
  
  if (booking.slot_name) {
    y = drawKeyValueRow(doc, 'Playground Slot:', `${booking.slot_name} (${booking.start_time} - ${booking.end_time})`, y);
  }

  y = drawKeyValueRow(doc, 'Reserved By:', booking.full_name, y);
  y = drawKeyValueRow(doc, 'Apartment Unit:', `${booking.apartment_number} (${booking.building_block})`, y);
  y = drawKeyValueRow(doc, 'Purpose / Note:', booking.purpose || 'Personal Recreation', y);
  y = drawKeyValueRow(doc, 'Total Booking Fee:', `₹${parseFloat(booking.total_price).toFixed(2)}`, y);

  y += 20;

  // Rules Box
  if (booking.booking_rules) {
    doc.rect(50, y, doc.page.width - 100, 60).fill('#f8fafc');
    doc.fontSize(9).fillColor('#1e3a8a').text('Facility Rules & Guidelines:', 65, y + 10, { bold: true });
    doc.fontSize(8.5).fillColor('#475569').text(booking.booking_rules, 65, y + 25, { width: doc.page.width - 130 });
    y += 75;
  }

  // QR / Verification Simulation
  doc.rect(50, y, 100, 40).strokeColor('#2563eb').lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#2563eb').text('AUTHORIZED PASS', 55, y + 15, { align: 'center', width: 90 });

  drawFooter(doc);
  doc.end();
};

/**
 * Generate Billing Invoice / Receipt PDF
 */
const generateBillInvoicePDF = (bill, writeStream) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(writeStream);

  drawHeader(doc, 'Official Society Tax Invoice', bill.bill_number);

  let y = 120;

  // Paid / Pending banner
  const isPaid = bill.status === 'Paid';
  doc.rect(50, y, doc.page.width - 100, 32).fill(isPaid ? '#ecfdf5' : '#fffbeb');
  doc.fontSize(12).fillColor(isPaid ? '#059669' : '#d97706')
     .text(`PAYMENT STATUS: ${bill.status.toUpperCase()}`, 65, y + 10, { bold: true });

  y += 50;

  // Bill To Box
  doc.rect(50, y, (doc.page.width - 110) / 2, 85).strokeColor('#e2e8f0').lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#1e3a8a').text('INVOICED TO:', 60, y + 10, { bold: true });
  doc.fontSize(10).fillColor('#0f172a').text(bill.full_name || 'Resident', 60, y + 25);
  doc.fontSize(9).fillColor('#64748b').text(`Apartment: ${bill.apartment_number} (${bill.building_block})`, 60, y + 40);
  doc.text(`Email: ${bill.email || 'N/A'}`, 60, y + 54);
  doc.text(`Phone: ${bill.phone || 'N/A'}`, 60, y + 68);

  // Invoice Details Box
  const rightX = 50 + (doc.page.width - 110) / 2 + 10;
  doc.rect(rightX, y, (doc.page.width - 110) / 2, 85).strokeColor('#e2e8f0').lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#1e3a8a').text('INVOICE META:', rightX + 10, y + 10, { bold: true });
  doc.fontSize(9).fillColor('#64748b').text(`Invoice No: ${bill.bill_number}`, rightX + 10, y + 25);
  doc.text(`Billing Date: ${bill.billing_date}`, rightX + 10, y + 40);
  doc.text(`Due Date: ${bill.due_date}`, rightX + 10, y + 54);
  doc.text(`Bill Type: ${(bill.bill_type || 'Maintenance').toUpperCase()}`, rightX + 10, y + 68);

  y += 105;

  // Line Item Table
  doc.rect(50, y, doc.page.width - 100, 24).fill('#1e293b');
  doc.fontSize(9).fillColor('#ffffff').text('DESCRIPTION', 60, y + 7, { bold: true });
  doc.text('CATEGORY', 350, y + 7, { bold: true });
  doc.text('AMOUNT (INR)', doc.page.width - 150, y + 7, { bold: true, align: 'right' });
  y += 24;

  doc.rect(50, y, doc.page.width - 100, 45).strokeColor('#e2e8f0').lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#0f172a').text(bill.title, 60, y + 10, { bold: true });
  doc.fontSize(8.5).fillColor('#64748b').text(bill.description || 'Society service charge', 60, y + 25, { width: 280 });
  doc.fontSize(9).fillColor('#475569').text(bill.bill_type || 'Service', 350, y + 15);
  doc.fontSize(11).fillColor('#0f172a').text(`₹${parseFloat(bill.amount).toFixed(2)}`, doc.page.width - 150, y + 15, { bold: true, align: 'right' });

  y += 55;

  // Total Summary
  doc.rect(doc.page.width - 230, y, 180, 36).fill('#f1f5f9');
  doc.fontSize(11).fillColor('#1e3a8a').text('Total Due:', doc.page.width - 220, y + 12, { bold: true });
  doc.fontSize(13).fillColor('#1e3a8a').text(`₹${parseFloat(bill.amount).toFixed(2)}`, doc.page.width - 130, y + 11, { bold: true, align: 'right' });

  y += 55;

  if (isPaid && bill.paid_at) {
    doc.rect(50, y, doc.page.width - 100, 40).fill('#ecfdf5');
    doc.fontSize(9).fillColor('#059669').text(`Payment Settled on ${new Date(bill.paid_at).toLocaleString('en-IN')}`, 65, y + 14, { bold: true });
  }

  drawFooter(doc);
  doc.end();
};

module.exports = {
  generateComplaintPDF,
  generateBookingInvoicePDF,
  generateBillInvoicePDF
};
