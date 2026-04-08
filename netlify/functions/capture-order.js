import fetch from 'node-fetch';

export default async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { orderID } = await req.json();

  if (!orderID) {
    return res.status(400).json({ error: 'Order ID required' });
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

    // Capture order
    const captureResponse = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderID}/capture`, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      }
    });

    const captureData = await captureResponse.json();

    if (captureData.status === 'COMPLETED') {
      res.status(200).json({ status: 'success', details: captureData });
    } else {
      res.status(422).json({ error: 'Payment capture failed', details: captureData });
    }
  } catch (error) {
    console.error('Capture order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const config = { path: '/.netlify/functions/capture-order' };
