const paymentService = require('../services/paymentService');

exports.initiatePayment = async (req, res) => {
  try {
    const { gateway, amount, currency, orderId, customerDetails } = req.body;
    
    if (!gateway || !amount || !orderId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const response = await paymentService.processPayment({
      gateway,
      amount,
      currency: currency || 'BDT',
      orderId,
      customerDetails
    });

    res.status(200).json({
      success: true,
      message: 'Payment initiated successfully',
      data: response
    });
  } catch (error) {
    console.error('Payment Initiation Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.paymentCallback = async (req, res) => {
  try {
    const { gateway } = req.params;
    const payload = req.body;
    
    const status = await paymentService.verifyCallback(gateway, payload);
    
    if (status.success) {
      // Redirect to frontend success page
      res.redirect(`http://localhost:3000/payment/success?order_id=${status.orderId}`);
    } else {
      res.redirect(`http://localhost:3000/payment/failed?reason=${status.reason}`);
    }
  } catch (error) {
    console.error('Payment Callback Error:', error);
    res.status(500).json({ success: false, error: 'Callback verification failed' });
  }
};

exports.webhookHandler = async (req, res) => {
  try {
    const { gateway } = req.params;
    const signature = req.headers['stripe-signature'] || req.headers['x-binance-sig'];
    const payload = req.body; // Raw body required for stripe webhooks

    await paymentService.handleWebhook(gateway, payload, signature);
    
    res.status(200).send('Webhook received and verified');
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
};

exports.getPaymentMethods = (req, res) => {
  const methods = paymentService.getAvailableMethods();
  res.status(200).json({ success: true, data: methods });
};
