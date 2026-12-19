/**
 * Styles for diary book pages. Kept as a string so the same look is used
 * in the app and inside downloaded / printed pages.
 */
export const BOOK_CSS = `
.bk-page{--bk-ink:#2f2552;--bk-mute:#6f6790;--bk-pur:#4a3a8a;--bk-lav:#ddd3f8;--bk-mint:#cdeedd;--bk-peach:#fddccf;--bk-sky:#d3e3fc;--bk-line:#ece8f6;
  position:relative;overflow:hidden;isolation:isolate;overflow-wrap:anywhere;background:#fff;color:var(--bk-ink);border-radius:22px;border:1px solid var(--bk-line);
  padding:30px 26px 18px;max-width:880px;margin:0 auto;font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.bk-blob{position:absolute;z-index:-1;border-radius:46px;display:block}
.bk-blob.b1{top:-40px;left:-40px;width:210px;height:150px;background:var(--bk-lav)}
.bk-blob.b2{top:-30px;right:-50px;width:190px;height:130px;background:var(--bk-mint)}
.bk-blob.b3{bottom:-50px;left:-40px;width:200px;height:140px;background:var(--bk-peach)}
.bk-blob.b4{bottom:-40px;right:-40px;width:180px;height:130px;background:var(--bk-sky)}
.bk-head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;margin:0 0 18px}
.bk-brand{font-size:12px;letter-spacing:4px;font-weight:700;color:var(--bk-pur)}
.bk-head h2{margin:4px 0 6px;font:700 32px/1.15 Georgia,"Times New Roman",serif;color:var(--bk-ink);letter-spacing:-.01em}
.bk-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.bk-chips span{background:#fff;border:1px solid var(--bk-line);color:var(--bk-ink);border-radius:99px;padding:3px 11px;font-size:12.5px;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.bk-chips .pk{background:var(--bk-peach);border-color:var(--bk-peach)}
.bk-chips i{width:10px;height:10px;border-radius:50%;display:inline-block}
.bk-sp{width:110px;flex:none;margin:4px auto 0}.bk-sp svg{width:100%;height:auto;display:block}
.bk-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.bk-sec{background:#fff;border:1px solid var(--bk-line);border-top:6px solid var(--bk-lav);border-radius:16px;padding:12px 14px;break-inside:avoid}
.bk-sec:nth-child(4n+2){border-top-color:var(--bk-mint)}.bk-sec:nth-child(4n+3){border-top-color:var(--bk-peach)}.bk-sec:nth-child(4n+4){border-top-color:var(--bk-sky)}
.bk-sec.wide,.bk-quote.wide{grid-column:1/-1}
.bk-sec h3{margin:0 0 8px;font-size:13px;letter-spacing:1.4px;text-transform:uppercase;color:var(--bk-pur);display:flex;align-items:center;gap:6px}
.bk-sec h3 span{width:30px;height:32px;display:inline-block}.bk-sec h3 svg{width:100%;height:100%}
.bk-sec p{margin:6px 0}.bk-sec small{display:block;font-size:11.5px;color:var(--bk-mute);font-weight:600;letter-spacing:.3px}
.bk-big{font-size:17px;font-weight:700}.bk-res{color:var(--bk-pur);font-weight:600}
.bk-aff{font-style:italic;color:var(--bk-pur);background:var(--bk-lav);border-radius:10px;padding:8px 10px}
.bk-tasks{list-style:none;margin:0;padding:0}.bk-tasks li{display:flex;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bk-line)}
.bk-tasks li b{width:16px;color:var(--bk-mute)}.bk-tasks li.done b{color:var(--bk-pur)}.bk-tasks li.moved{color:var(--bk-mute)}
.bk-meter{display:grid;grid-template-columns:88px 1fr 34px;align-items:center;gap:8px;font-size:13px;margin:5px 0}
.bk-meter i{height:8px;background:var(--bk-lav);border-radius:99px;overflow:hidden;display:block}.bk-meter i b{display:block;height:100%;background:var(--bk-pur);border-radius:99px}
.bk-meter em{font-style:normal;color:var(--bk-mute);font-size:12px}
.bk-facts{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bk-facts li{background:var(--bk-sky);border-radius:10px;padding:6px 9px}.bk-facts b{font-weight:600}
.bk-line{margin:6px 0 0}
.bk-money{list-style:none;margin:0;padding:0}.bk-money li{display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bk-line)}
.bk-money i{width:9px;height:9px;border-radius:50%;flex:none}.bk-money span{flex:1}
.bk-tot{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--bk-mute)}.bk-tot b{color:var(--bk-ink)}
.bk-qa{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 16px}
.bk-quote{margin:0;text-align:center;font:italic 19px/1.4 Georgia,serif;color:var(--bk-pur);padding:16px;border-top:2px solid var(--bk-line);border-bottom:2px solid var(--bk-line)}
.bk-empty{text-align:center;color:var(--bk-mute);padding:40px 0}
.bk-foot{display:flex;justify-content:space-between;margin-top:14px;font-size:12px;color:var(--bk-mute);letter-spacing:.5px}
.bk-cover{text-align:center;padding:30px 20px}.bk-cover h2{font:700 40px/1.1 Georgia,serif;margin:8px 0;color:var(--bk-ink)}
.bk-cover .bk-sp{width:150px;margin:10px auto}
@media (max-width:640px){.bk-cols,.bk-qa,.bk-facts{grid-template-columns:1fr}.bk-page{padding:16px 14px 12px}.bk-head h2{font-size:19px}.bk-sp{width:64px}}
@media print{.bk-page{border-radius:0;max-width:none;page-break-after:always}}
`;
