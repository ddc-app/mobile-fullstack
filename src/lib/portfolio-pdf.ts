/**
 * The portfolio as a self-contained printable page. Both "Download PDF"
 * buttons route through this HTML: the website opens it in a new window and
 * calls print() (the browser's Save as PDF), the app feeds the same markup to
 * expo-print. Keep website/src/lib/portfolio-pdf.ts (the website copy) in sync.
 */

export interface PortfolioShift {
  title: string;
  hours: number;
  verified: boolean;
  details: string; // "practice · location · dates · with mentor"
  feedback?: string;
  mentor?: string;
}

export interface PortfolioData {
  name: string;
  subtitle: string; // grade · school, or email
  statusLine: string; // certified line or academy progress
  verifiedHours: number;
  shiftCount: number;
  modulesDone: number;
  modulesTotal: number;
  shifts: PortfolioShift[];
  modules: string[];
  reflection?: { text: string; shiftTitle: string };
  academyPct: number;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function portfolioShareText(d: PortfolioData): string {
  return (
    `${d.name} — shadow360 portfolio\n` +
    `${d.statusLine}\n` +
    `${d.verifiedHours} verified shadowing hours · ${d.shiftCount} shifts · ` +
    `${d.modulesDone}/${d.modulesTotal} Academy modules\n` +
    'Explore healthcare careers at https://shadow360.app'
  );
}

export function portfolioHtml(d: PortfolioData): string {
  const shifts = d.shifts
    .map(
      (s) => `
      <div class="shift">
        <p class="shift-title">${esc(s.title)}
          <span class="${s.verified ? 'ok' : 'pending'}">· ${s.hours}h ${s.verified ? 'verified' : 'pending'}</span>
        </p>
        <p class="muted">${esc(s.details)}</p>
        ${s.feedback ? `<p class="feedback">&ldquo;${esc(s.feedback)}&rdquo;${s.mentor ? ` — ${esc(s.mentor)}` : ''}</p>` : ''}
      </div>`,
    )
    .join('');

  const modules = d.modules.map((m) => `<span class="tag">${esc(m)}</span>`).join('');

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${esc(d.name)} — shadow360 portfolio</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; margin: 0; }
  body {
    font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #111827; background: #fff; padding: 40px 48px; font-size: 13px; line-height: 1.5;
  }
  header { display: flex; justify-content: space-between; align-items: baseline;
    border-bottom: 3px solid #2563eb; padding-bottom: 14px; }
  h1 { font-size: 24px; letter-spacing: -0.02em; }
  .brand { font-weight: 800; color: #2563eb; font-size: 14px; }
  .muted { color: #6b7280; font-size: 12px; }
  .status { margin-top: 4px; font-weight: 600; font-size: 12px; color: #374151; }
  .stats { display: flex; gap: 0; margin: 18px 0; background: #f9fafb; border-radius: 12px; padding: 12px 0; }
  .stat { flex: 1; text-align: center; }
  .stat b { display: block; font-size: 22px; color: #2563eb; }
  .stat span { font-size: 11px; color: #6b7280; }
  h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; margin: 18px 0 8px; }
  .shift { margin-bottom: 10px; }
  .shift-title { font-weight: 700; font-size: 13px; }
  .ok { color: #059669; font-size: 11px; font-weight: 600; }
  .pending { color: #d97706; font-size: 11px; font-weight: 600; }
  .feedback { font-style: italic; color: #374151; font-size: 12px; margin-top: 2px; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { background: #ecfdf5; color: #047857; border-radius: 999px; padding: 3px 10px;
    font-size: 11px; font-weight: 600; }
  .reflection { border-left: 4px solid #2563eb; background: #eff6ff; border-radius: 0 10px 10px 0;
    padding: 12px 14px; font-style: italic; color: #374151; }
  .reflection .muted { margin-top: 6px; font-style: normal; font-weight: 700; }
  footer { margin-top: 26px; padding-top: 10px; border-top: 1px solid #e5e7eb;
    font-size: 11px; color: #9ca3af; display: flex; justify-content: space-between; }
  @page { margin: 12mm; }
</style>
</head>
<body>
  <header>
    <div>
      <h1>${esc(d.name)}</h1>
      <p class="muted">${esc(d.subtitle)}</p>
      <p class="status">★ ${esc(d.statusLine)}</p>
    </div>
    <div class="brand">shadow360</div>
  </header>

  <div class="stats">
    <div class="stat"><b>${d.verifiedHours}</b><span>Verified hours</span></div>
    <div class="stat"><b>${d.shiftCount}</b><span>Shifts</span></div>
    <div class="stat"><b>${d.modulesDone}/${d.modulesTotal}</b><span>Modules</span></div>
  </div>

  <h2>Clinical Experience</h2>
  ${shifts || '<p class="muted">No completed shifts yet.</p>'}

  <h2>Completed Modules (${d.academyPct}% of the Readiness Academy)</h2>
  <div class="tags">${modules || '<p class="muted">None yet.</p>'}</div>

  ${
    d.reflection
      ? `<h2>Reflection Highlight</h2>
  <div class="reflection">${esc(d.reflection.text)}
    <p class="muted">${esc(d.reflection.shiftTitle)} reflection</p>
  </div>`
      : ''
  }

  <footer>
    <span>Generated by shadow360 — a shareable record of real clinical shadowing.</span>
    <span>shadow360.app</span>
  </footer>
</body>
</html>`;
}
