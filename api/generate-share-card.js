module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  res.status(200).json({
    ok: true,
    imageUrl: null,
    mode: 'client-side',
    note: 'Fork currently generates Instagram Story cards in the browser with html2canvas.',
  });
};
