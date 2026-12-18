/**
 * Styles for diary book pages. Kept as a string so the same look is used
 * in the app and inside downloaded / printed pages.
 */
export const BOOK_CSS = `
.bk-page{--bk-ink:#2e2440;--bk-mute:#6f6585;--bk-pur:#7c5cd6;--bk-lav:#efe8fb;--bk-line:#e4dcf3;
  background:#fffdf8;color:var(--bk-ink);border-radius:18px;box-shadow:0 1px 2px rgba(60,40,90,.08),0 8px 30px rgba(60,40,90,.10);
  padding:22px 22px 14px;max-width:860px;margin:0 auto;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background-image:linear-gradient(transparent 31px,rgba(124,92,214,.06) 32px);background-size:100% 32px}
.bk-head{display:flex;justify-content:space-between;gap:12px;align-items:center;background:linear-gradient(135deg,#7c5cd6,#a98be0);color:#fff;
  border-radius:14px;padding:16px 18px;margin:-6px -6px 16px}
.bk-brand{font-size:11px;letter-spacing:2.5px;font-weight:700;opacity:.9}
.bk-head h2{margin:4px 0 8px;font-size:22px;line-height:1.25;font-weight:700}
.bk-chips{display:flex;flex-wrap:wrap;gap:6px}
.bk-chips span{background:rgba(255,255,255,.22);border-radius:99px;padding:3px 10px;font-size:12.5px;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.bk-chips .pk{background:#fbd9e6;color:#8b2c55}
.bk-chips i{width:10px;height:10px;border-radius:50%;display:inline-block;border:1.5px solid #fff}
.bk-sp{width:86px;flex:none}.bk-sp svg{width:100%;height:auto;display:block}
.bk-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bk-sec{background:#fff;border:1px solid var(--bk-line);border-radius:14px;padding:12px 14px;break-inside:avoid}
.bk-sec.wide,.bk-quote.wide{grid-column:1/-1}
.bk-sec h3{margin:0 0 8px;font-size:13px;letter-spacing:1.4px;text-transform:uppercase;color:var(--bk-pur);display:flex;align-items:center;gap:6px}
.bk-sec h3 span{width:30px;height:32px;display:inline-block}.bk-sec h3 svg{width:100%;height:100%}
.bk-sec p{margin:6px 0}.bk-sec small{display:block;font-size:11.5px;color:var(--bk-mute);font-weight:600;letter-spacing:.3px}
.bk-big{font-size:17px;font-weight:700}.bk-res{color:#2a9b62;font-weight:600}
.bk-aff{font-style:italic;color:#5b3fb0;background:var(--bk-lav);border-radius:10px;padding:8px 10px}
.bk-tasks{list-style:none;margin:0;padding:0}.bk-tasks li{display:flex;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bk-line)}
.bk-tasks li b{width:16px;color:var(--bk-mute)}.bk-tasks li.done b{color:#2a9b62}.bk-tasks li.moved{color:var(--bk-mute)}
.bk-meter{display:grid;grid-template-columns:88px 1fr 34px;align-items:center;gap:8px;font-size:13px;margin:5px 0}
.bk-meter i{height:8px;background:var(--bk-lav);border-radius:99px;overflow:hidden;display:block}.bk-meter i b{display:block;height:100%;background:var(--bk-pur);border-radius:99px}
.bk-meter em{font-style:normal;color:var(--bk-mute);font-size:12px}
.bk-facts{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bk-facts li{background:#f7f4fd;border-radius:10px;padding:6px 9px}.bk-facts b{font-weight:600}
.bk-line{margin:6px 0 0}
.bk-money{list-style:none;margin:0;padding:0}.bk-money li{display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bk-line)}
.bk-money i{width:9px;height:9px;border-radius:50%;flex:none}.bk-money span{flex:1}
.bk-tot{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--bk-mute)}.bk-tot b{color:var(--bk-ink)}
.bk-qa{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}
.bk-quote{margin:0;text-align:center;font:italic 19px/1.4 Georgia,serif;color:#5b3fb0;padding:16px;border-top:2px solid var(--bk-line);border-bottom:2px solid var(--bk-line)}
.bk-empty{text-align:center;color:var(--bk-mute);padding:40px 0}
.bk-foot{display:flex;justify-content:space-between;margin-top:14px;font-size:12px;color:var(--bk-mute);letter-spacing:.5px}
.bk-cover{text-align:center;padding:30px 20px}.bk-cover h2{font-size:34px;margin:8px 0;color:#5b3fb0}
.bk-cover .bk-sp{width:150px;margin:10px auto}
@media (max-width:640px){.bk-cols,.bk-qa,.bk-facts{grid-template-columns:1fr}.bk-page{padding:16px 14px 12px}.bk-head h2{font-size:19px}.bk-sp{width:64px}}
@media print{.bk-page{box-shadow:none;border-radius:0;max-width:none;page-break-after:always;background-image:none}}
`;
