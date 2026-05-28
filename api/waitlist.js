const { escapeHtml, sendResendEmail } = require('./_email');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const { name = '', email = '', source = 'unknown' } = req.body || {};
    if (!email || !String(email).includes('@')) {
      res.status(400).json({ ok: false, error: 'Valid email required' });
      return;
    }

    const firstName = escapeHtml(name).trim() || 'there';
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;color:#111;">
        <p>Hey ${firstName},</p>
        <p>You're on the list. We'll reach out when Kiya, Fork's AI coach, is ready to launch.</p>
        <p>In the meantime, take a Quiz if you haven't yet:</p>
        <p><a href="https://forkpath.app" style="background:#D4A827;color:#080A0C;text-decoration:none;font-weight:800;padding:12px 16px;border-radius:10px;display:inline-block;">Take a Quiz →</a></p>
        <p>— Fork</p>
      </div>`;

    const result = await sendResendEmail({
      to: email,
      subject: "You're on the Kiya waitlist",
      html,
    });

    res.status(200).json({ ok: true, source, result });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
};
