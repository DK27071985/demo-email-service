const express = require('express');
const { Resend } = require('resend');

const app = express();
app.use(express.json());

const resend = new Resend(process.env.RESEND_API_KEY);
const TO_EMAIL = process.env.TO_EMAIL || 'test@example.com';

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/send-retention-email', async (req, res) => {
  const { firstName, policyType, premium, quoteNumber } = req.body;

  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: TO_EMAIL,
      subject: `${firstName || 'Valued customer'}, here's an exclusive offer just for you`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #003781; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Allianz</h1>
          </div>

          <div style="padding: 32px; background: #ffffff;">
            <h2 style="color: #003781;">Dear ${firstName || 'Valued Customer'},</h2>

            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              We noticed you were considering cancelling your
              <strong>${policyType || 'insurance'} policy</strong>.
              Before you go, we'd like to offer you something special.
            </p>

            <div style="background: #f0f4ff; border-left: 4px solid #003781; padding: 20px; margin: 24px 0; border-radius: 4px;">
              <h3 style="color: #003781; margin-top: 0;">Exclusive Retention Offer</h3>
              <p style="font-size: 24px; font-weight: bold; color: #003781; margin: 8px 0;">
                15% discount on your premium
              </p>
              <p style="color: #555; margin: 0;">
                Current premium: <strong>${premium ? `$${premium}/month` : 'your current rate'}</strong><br/>
                New premium: <strong style="color: #22c55e;">${premium ? `$${(premium * 0.85).toFixed(2)}/month` : '15% less'}</strong>
              </p>
            </div>

            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              This offer is valid for the next <strong>48 hours</strong>.
              Log in to your account to accept this offer and keep your policy active.
            </p>

            <div style="text-align: center; margin: 32px 0;">
              <a href="https://www.allianzdemo.com/account/dashboard"
                 style="background-color: #003781; color: white; padding: 14px 32px;
                        text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">
                Keep My Policy
              </a>
            </div>

            <p style="color: #888; font-size: 13px;">
              Policy reference: ${quoteNumber || 'N/A'}<br/>
              If you have questions, call us at 1800-ALLIANZ or reply to this email.
            </p>
          </div>

          <div style="background: #f5f5f5; padding: 16px; text-align: center;">
            <p style="color: #888; font-size: 12px; margin: 0;">
              © 2026 Allianz Demo. This is a demo email for training purposes.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return res.status(400).json({ success: false, error });
    }

    console.log('Email sent:', data);
    res.json({ success: true, id: data?.id });
  } catch (err) {
    console.error('Unexpected error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Allianz email service running on port ${PORT}`);
});
