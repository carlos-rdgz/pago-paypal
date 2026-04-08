import fetch from 'node-fetch';

export default async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { amount } = await req.json();

  if (!amount || amount !== 100.00) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  const CLIENT_ID = 'AZ76UO7W1fyfHbw4LQaVt5eLReml3BybkoOTLYQGL6meu-4tmBwOU-tsVA3BQhNFVcyfL7FRGAyuCR3G';
  const CLIENT_SECRET = 'EKaE2HzQBuqwS0uqxmvnX2fak42KDyxwBcptxRuVNYn3lzt5YpZUufxjCB_n3JN8ANShf2VxAba6I-QD';

  try {
    // Get access token
    const tokenResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
      method: 'post',
      auth: {
        username: CLIENT_ID,
        password: CLIENT_SECRET
      },
      headers: {
        'Accept': 'application/json',
        'Accept-Language': 'en_US',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials'
    });

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      throw new Error('Failed to get access token');
    }

    // Create order
    const orderResponse = await fetch('https://api-m.sandbox.paypal.com/v2/checkout/orders', {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'PayPal-Request-Id': `pagopaypal-${Date.now()}`
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: 'USD',
            value: '100.00'
          },
          description: 'Pago seguro via PagoPayPal'
        }]
      })
    });

    const orderData = await orderResponse.json();

    if (orderData.status === 'CREATED') {
      res.status(200).json({ id: orderData.id });
    } else {
      res.status(500).json({ error: 'Failed to create order', details: orderData });
    }
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const config = { path: '/.netlify/functions/create-order' };
