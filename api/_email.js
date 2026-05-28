function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;',
  }[char]));
}

function renderList(items, limit = 4) {
  return (items || []).filter(Boolean).slice(0, limit)
    .map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderResultEmailHTML(resultData) {
  const top = resultData?.topMatch || resultData?.results?.[0] || {};
  const guideName = resultData?.guideName || 'Fork Quiz';
  const resources = (top.resources || []).slice(0, 4).map((r) =>
    `<a href="${escapeHtml(r.url)}" style="display:inline-block;margin:8px 8px 0 0;padding:10px 14px;background:rgba(212,168,39,.10);border:1px solid rgba(212,168,39,.35);border-radius:8px;color:#D4A827;text-decoration:none;font-size:13px;font-weight:600;">${escapeHtml(r.label)}</a>`
  ).join('');

  return `<!doctype html><html><body style="margin:0;background:#080A0C;color:#F0F2F4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:24px 0;">
  <div style="max-width:600px;margin:0 auto;padding:0 18px;">
    <div style="text-align:center;margin-bottom:32px;">
      <img src="https://forkpath.app/fork-logo-dark.png" alt="Fork" width="52" height="52" style="border-radius:10px;">
    </div>
    <div style="height:4px;background:linear-gradient(90deg,#E05A3A,#D4A827,#2E7D52);border-radius:4px;margin-bottom:28px;"></div>
    <div style="background:linear-gradient(135deg,rgba(212,168,39,.08) 0%,rgba(14,17,20,.6) 100%);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:32px;">
      <div style="display:inline-block;background:linear-gradient(135deg,#D4A827,#F0C94A);color:#080A0C;border-radius:999px;padding:8px 14px;font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;margin-bottom:16px;">Top Match</div>
      <h1 style="font-family:Georgia,serif;font-weight:400;font-size:42px;line-height:1.05;margin:0 0 12px;color:#F0F2F4;">${top.icon || '✦'} ${escapeHtml(top.title || 'Your Fork Result')}</h1>
      <h2 style="font-size:19px;line-height:1.4;margin:0 0 20px;color:#D4A827;font-weight:400;">${escapeHtml(top.headlineText || top.tagline || top.blurb || '')}</h2>
      <p style="line-height:1.7;color:rgba(240,242,244,.72);font-size:15px;margin:0 0 28px;">${escapeHtml(top.summary || top.blurb || '')}</p>
      <div style="height:1px;background:rgba(255,255,255,.08);margin:24px 0;"></div>
      <h3 style="margin:0 0 12px;color:#F0F2F4;font-size:16px;font-weight:700;">Why this fits you</h3>
      <ul style="line-height:1.65;color:rgba(240,242,244,.78);font-size:14px;margin:0 0 24px;padding-left:20px;">${renderList(top.whyThisFits || top.highlights)}</ul>
      <h3 style="margin:0 0 12px;color:#F0F2F4;font-size:16px;font-weight:700;">Highlights</h3>
      <ul style="line-height:1.65;color:rgba(240,242,244,.78);font-size:14px;margin:0 0 24px;padding-left:20px;">${renderList(top.highlights)}</ul>
      ${(top.headsUp || top.realityCheck) ? `<h3 style="margin:0 0 12px;color:#F0F2F4;font-size:16px;font-weight:700;">Heads up</h3><p style="line-height:1.7;color:rgba(240,242,244,.72);font-size:14px;margin:0 0 24px;">${escapeHtml(top.headsUp || top.realityCheck || '')}</p>` : ''}
      ${(top.actions && top.actions.length) ? `<h3 style="margin:0 0 12px;color:#F0F2F4;font-size:16px;font-weight:700;">Do this next</h3><ul style="line-height:1.65;color:rgba(240,242,244,.78);font-size:14px;margin:0 0 24px;padding-left:20px;">${renderList(top.actions, 3)}</ul>` : ''}
      ${resources ? `<h3 style="margin:0 0 12px;color:#F0F2F4;font-size:16px;font-weight:700;">Resources</h3><div style="margin:0 0 8px;">${resources}</div>` : ''}
    </div>
    <div style="text-align:center;margin-top:32px;">
      <a href="https://forkpath.app" style="display:inline-block;background:linear-gradient(135deg,#D4A827,#F0C94A);color:#080A0C;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:10px;font-size:15px;">Explore Other Quizzes →</a>
    </div>
    <div style="text-align:center;margin-top:32px;padding-top:24px;border-top:1px solid rgba(255,255,255,.08);">
      <p style="margin:0;color:rgba(240,242,244,.45);font-size:12px;">You received this because you requested your ${escapeHtml(guideName)} results from Fork.</p>
    </div>
  </div>
</body></html>`;
}

async function sendResendEmail({ to, subject, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || 'Fork <noreply@forkpath.app>';
  if (!apiKey) return { dryRun: true, id: 'missing-resend-api-key' };
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.message || 'Resend email failed');
  return data;
}

module.exports = { escapeHtml, renderResultEmailHTML, sendResendEmail };
