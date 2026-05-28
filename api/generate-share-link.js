module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let hash = '';
  for (let i = 0; i < 7; i += 1) {
    hash += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  const host = req.headers.host || 'forkpath.app';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  res.status(200).json({
    ok: true,
    hash,
    shareUrl: `${protocol}://${host}/r/${hash}`,
    note: 'Short-link persistence requires a database before public launch.',
  });
};
