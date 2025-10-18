const axios = require('axios');
const crypto = require('crypto');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { product_type } = req.body;
    if (!product_type) {
      return res.status(400).json({ error: 'product_type is required' });
    }

    // These are your secrets, read from Vercel's Environment Variables
    const LAKU6_SECRET_KEY = process.env.LAKU6_SECRET_KEY;
    const LAKU6_CAMPAIGN_ID_SMARTPHONE = process.env.LAKU6_CAMPAIGN_ID_SMARTPHONE;
    const LAKU6_CAMPAIGN_ID_NON_SMARTPHONE = process.env.LAKU6_CAMPAIGN_ID_NON_SMARTPHONE;

    // Use the staging URL for development, change for production
    const laku6_url = 'https://lk6-web-stage.carousellinternal.com/campaign-trade-in/api/v1/courier-assistance/device-list';
    
    const campaignId = product_type === 'smartphone'
      ? LAKU6_CAMPAIGN_ID_SMARTPHONE
      : LAKU6_CAMPAIGN_ID_NON_SMARTPHONE;

    const requestPayload = {
      campaign_id: campaignId,
      product_type: product_type,
    };
    
    const rawHttpBody = JSON.stringify(requestPayload);

    const signatureBaseString = `${laku6_url}|${rawHttpBody}`;
    const signature = crypto
      .createHmac('sha256', LAKU6_SECRET_KEY)
      .update(signatureBaseString)
      .digest('hex');

    const laku6Response = await axios.post(laku6_url, requestPayload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': signature,
      },
    });

    // Send the data back to your Shopify front-end
    res.status(200).json(laku6Response.data);

  } catch (error) {
    console.error('Error in Laku6 proxy:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'An internal server error occurred.' });
  }
}