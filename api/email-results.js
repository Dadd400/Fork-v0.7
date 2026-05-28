const { renderResultEmailHTML, sendResendEmail } = require('./_email');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const { email = '', addToWaitlist = true, resultData = {} } = req.body || {};
    if (!email || !String(email).includes('@')) {
      res.status(400).json({ ok: false, error: 'Valid email required' });
      return;
    }

    const guideName = resultData.guideName || 'Fork Quiz';
    const html = renderResultEmailHTML(resultData);
    const result = await sendResendEmail({
      to: email,
      subject: `Your ${guideName} Results — Fork`,
      html,
    });

    if (addToWaitlist) {
      await sendResendEmail({
        to: email,
        subject: "You're on the Kiya waitlist",
        html: `<p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;">You're on the list. We'll reach out when Kiya is ready. — Fork</p>`,
      }).catch(() => null);
    }

    res.status(200).json({ ok: true, result });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
};
