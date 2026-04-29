// certificateRoutes.js
const express = require('express');
const router = express.Router();
const { generateCertificate, downloadCertificate, getUserCertificates, verifyCertificate } = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');

router.post('/generate/:courseId', protect, generateCertificate);
router.get('/download/:id', protect, downloadCertificate);
router.get('/my', protect, getUserCertificates);
router.get('/verify/:certId', verifyCertificate);

module.exports = router;
