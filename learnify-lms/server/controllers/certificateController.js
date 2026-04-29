const asyncHandler = require('express-async-handler');
const PDFDocument = require('pdfkit');
const Certificate = require('../models/Certificate');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Course = require('../models/Course');

exports.generateCertificate = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user._id;

  const progress = await Progress.findOne({ user: userId, course: courseId });
  if (!progress?.isCompleted) {
    return res.status(400).json({ message: 'Course not completed yet' });
  }

  let cert = await Certificate.findOne({ user: userId, course: courseId });
  if (cert) return res.json({ success: true, certificate: cert });

  const user = await User.findById(userId);
  const course = await Course.findById(courseId).populate('instructor', 'name');

  cert = await Certificate.create({ user: userId, course: courseId });
  await User.findByIdAndUpdate(userId, { $push: { certificates: cert._id } });

  res.json({ success: true, certificate: cert });
});

exports.downloadCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findById(req.params.id)
    .populate('user', 'name')
    .populate('course', 'title');

  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  if (cert.user._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized' });
  }

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="certificate-${cert.certificateId}.pdf"`);
  doc.pipe(res);

  // Certificate Design
  const W = 841.89, H = 595.28;
  doc.rect(0, 0, W, H).fill('#0f172a');

  // Gold border
  doc.rect(20, 20, W - 40, H - 40).lineWidth(3).stroke('#f59e0b');
  doc.rect(30, 30, W - 60, H - 60).lineWidth(1).stroke('#f59e0b');

  // Header
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#f59e0b').text('LEARNIFY', 0, 60, { align: 'center' });
  doc.font('Helvetica').fontSize(10).fillColor('#94a3b8').text('AI-POWERED LEARNING PLATFORM', 0, 80, { align: 'center' });

  // Title
  doc.font('Helvetica-Bold').fontSize(38).fillColor('#ffffff').text('Certificate of Completion', 0, 130, { align: 'center' });

  // Body
  doc.font('Helvetica').fontSize(14).fillColor('#94a3b8').text('This certifies that', 0, 200, { align: 'center' });
  doc.font('Helvetica-Bold').fontSize(30).fillColor('#f59e0b').text(cert.user.name, 0, 225, { align: 'center' });
  doc.font('Helvetica').fontSize(14).fillColor('#94a3b8').text('has successfully completed the course', 0, 275, { align: 'center' });
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#ffffff').text(cert.course.title, 0, 300, { align: 'center' });

  // Date & ID
  doc.font('Helvetica').fontSize(11).fillColor('#64748b')
    .text(`Issued: ${new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 100, H - 100)
    .text(`Certificate ID: ${cert.certificateId}`, W - 320, H - 100);

  // Decorative line
  doc.moveTo(100, H - 115).lineTo(W - 100, H - 115).stroke('#f59e0b');

  doc.end();
});

exports.getUserCertificates = asyncHandler(async (req, res) => {
  const certs = await Certificate.find({ user: req.user._id })
    .populate('course', 'title thumbnail category');
  res.json({ success: true, certificates: certs });
});

exports.verifyCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findOne({ certificateId: req.params.certId })
    .populate('user', 'name')
    .populate('course', 'title');
  if (!cert) return res.status(404).json({ message: 'Certificate not found or invalid' });
  res.json({ success: true, valid: true, certificate: cert });
});
