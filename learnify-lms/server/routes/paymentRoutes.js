const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const asyncHandler = require('express-async-handler');
const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');

let stripe;
try { stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); } catch {}

router.post('/create-checkout', protect, asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (!stripe || !process.env.STRIPE_SECRET_KEY) {
    return res.status(400).json({ message: 'Payment not configured. Set STRIPE_SECRET_KEY.' });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: course.title, images: [course.thumbnail].filter(Boolean) },
        unit_amount: Math.round(course.price * 100)
      },
      quantity: 1
    }],
    mode: 'payment',
    success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}&courseId=${courseId}`,
    cancel_url: `${process.env.CLIENT_URL}/courses/${courseId}`,
    metadata: { courseId: courseId.toString(), userId: req.user._id.toString() }
  });

  res.json({ success: true, sessionId: session.id, url: session.url });
}));

router.post('/webhook', express.raw({ type: 'application/json' }), asyncHandler(async (req, res) => {
  if (!stripe) return res.status(200).json({ received: true });
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch { return res.status(400).send('Webhook signature failed'); }

  if (event.type === 'checkout.session.completed') {
    const { courseId, userId } = event.data.object.metadata;
    await User.findByIdAndUpdate(userId, { $addToSet: { enrolledCourses: courseId } });
    await Course.findByIdAndUpdate(courseId, { $inc: { totalEnrolled: 1 } });
    await Progress.findOneAndUpdate({ user: userId, course: courseId }, {}, { upsert: true, new: true });
  }

  res.json({ received: true });
}));

router.get('/verify/:sessionId', protect, asyncHandler(async (req, res) => {
  if (!stripe) return res.status(400).json({ message: 'Payment not configured' });
  const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
  res.json({ success: true, payment: session.payment_status, courseId: session.metadata.courseId });
}));

module.exports = router;
