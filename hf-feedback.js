(function () {
  'use strict';

  if (window.HFFeedback) return;

  var SCRIPT = document.currentScript || document.querySelector('script[data-key][src*="hf-feedback"]');
  var DEFAULT_API = 'https://api.dashboard.honest-family.com/api/public/feedback-pins';
  var MOBILE_MAX = 640;
  var LONG_PRESS_MS = 520;
  var MODE_KEEP_MS = 10 * 60 * 1000;
  var MOVE_TOLERANCE = 10;
  var MAX_FILE_BYTES = 1024 * 1024 * 1024;
  var MAX_FILES = 10;

  var KIND = {
    a: '링크', button: '버튼', input: '입력칸', textarea: '입력칸', select: '선택칸', label: '글자',
    img: '그림', picture: '그림', svg: '그림', canvas: '그림', video: '영상', figure: '그림',
    h1: '제목', h2: '제목', h3: '제목', h4: '제목', h5: '제목', h6: '제목',
    p: '글', li: '글', blockquote: '글', span: '글자', strong: '글자', em: '글자', b: '글자'
  };
  var MEANINGFUL = 'a,button,[role="button"],label,input,select,textarea,img,video,picture,svg,canvas,h1,h2,h3,h4,h5,h6,p,li,figure,blockquote';
  var DEVICE_KO = { pc: 'PC', mobile: '휴대폰', tablet: '태블릿' };
  var LAYOUT_KO = { pc: 'PC 화면', mobile: '모바일 화면', tablet: '태블릿 화면' };
  var BROWSER_KO = {
    'Chrome': '크롬', 'Safari': '사파리', 'Samsung Internet': '삼성 인터넷', 'Edge': '엣지', 'Whale': '웨일',
    'Firefox': '파이어폭스', 'Opera': '오페라', 'KakaoTalk': '카카오톡 안 브라우저', 'Naver App': '네이버 앱',
    'Instagram': '인스타그램 앱', 'Facebook': '페이스북 앱', 'LINE': '라인 앱', 'Daum App': '다음 앱'
  };
  var OS_KO = { 'Windows': '윈도우', 'macOS': '맥', 'Android': '안드로이드', 'iOS': 'iOS', 'iPadOS': 'iPadOS', 'Linux': '리눅스', 'ChromeOS': '크롬OS' };
  var STATUS_KO = { open: '남은 것', done: '수정 완료', confirmed: '최종 검수 완료' };
  var TEAM_LABEL = '제작팀';

  var ICON_PIN = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2h7A2.5 2.5 0 0 1 16 4.5v6A2.5 2.5 0 0 1 13.5 13H9l-3.6 3.1a.6.6 0 0 1-1-.45V13.2A2.5 2.5 0 0 1 4 10.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.5 7.5h5M10 5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var ICON_LIST = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7 5.5h9M7 10h9M7 14.5h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="3.8" cy="5.5" r="1.1" fill="currentColor"/><circle cx="3.8" cy="10" r="1.1" fill="currentColor"/><circle cx="3.8" cy="14.5" r="1.1" fill="currentColor"/></svg>';
  var ICON_X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var ICON_CLIP = '<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M13.5 6.5l-5.8 5.8a1.6 1.6 0 0 0 2.3 2.3l6-6a3.2 3.2 0 0 0-4.5-4.5l-6.2 6.2a4.8 4.8 0 0 0 6.8 6.8l5.2-5.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3.5 8.3l2.8 2.7L12.5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_TUCK = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M6 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 4.5v11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M7.5 2.5L4 6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CURSOR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cpath d='M3 3h17a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-5 4v-4H6a3 3 0 0 1-3-3z' fill='%232f6bff' stroke='white' stroke-width='1.6' stroke-linejoin='round'/%3E%3Cpath d='M9 10.5h8M13 6.5v8' stroke='white' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E\") 3 3, crosshair";

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.root{position:fixed;inset:0;pointer-events:none;font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,system-ui,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;font-size:14px;line-height:1.55;color:#111827;letter-spacing:-0.01em;word-break:keep-all;-webkit-font-smoothing:antialiased;--c:#2f6bff;--c2:#1f56e6;--soft:rgba(47,107,255,.10);--ok:#16a34a;--muted:#6b7280}',
    'button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;margin:0}',
    'button:focus-visible,textarea:focus-visible,input:focus-visible{outline:2px solid var(--c);outline-offset:2px}',
    '.bar{position:absolute;right:16px;top:var(--top,16px);display:flex;gap:8px;max-width:calc(100% - 32px);pointer-events:auto;z-index:6;transition:transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s}',
    '.bar .ls,.bar .hb{flex:none;white-space:nowrap}',
    '.bar .tg{min-width:0}',
    '.tg .lb{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.bar.away{transform:translateX(calc(100% + 24px));opacity:0;visibility:hidden;pointer-events:none;transition:transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s,visibility 0s linear .28s}',
    '.hb{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:999px;background:#fff;color:#4b5563;box-shadow:0 8px 24px -8px rgba(15,23,42,.35),0 0 0 1px rgba(15,23,42,.08)}',
    '.hb:hover{color:#111827;background:#f9fafb}',
    '.dock{position:absolute;right:0;top:50%;width:30px;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:14px 0 0 14px;background:#fff;color:#111827;box-shadow:0 8px 24px -8px rgba(15,23,42,.35),0 0 0 1px rgba(15,23,42,.08);pointer-events:auto;z-index:6;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transform:translateX(calc(100% + 4px));visibility:hidden;transition:transform .28s cubic-bezier(.2,.8,.2,1),background-color .2s,color .2s,visibility 0s linear .28s}',
    '.dock.show{transform:none;visibility:visible;transition:transform .28s cubic-bezier(.2,.8,.2,1) .12s,background-color .2s,color .2s}',
    '.dock:hover{background:#f9fafb}',
    '.dock.on{background:var(--c);color:#fff}',
    '.dock.drag{transition:none;cursor:grabbing}',
    '.dock .dot{position:absolute;left:4px;top:5px;width:9px;height:9px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 2px #fff}',
    '.tg{display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 14px 0 12px;border-radius:999px;background:#fff;color:#111827;font-weight:700;font-size:14px;box-shadow:0 8px 24px -8px rgba(15,23,42,.35),0 0 0 1px rgba(15,23,42,.08);transition:background-color .2s,color .2s,box-shadow .2s}',
    '.tg .sw{position:relative;width:34px;height:20px;border-radius:999px;background:#d1d5db;transition:background-color .2s;flex:none}',
    '.tg .sw:after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .22s cubic-bezier(.2,.8,.2,1)}',
    '.tg.on{background:var(--c);color:#fff;box-shadow:0 10px 26px -8px rgba(47,107,255,.65),0 0 0 3px rgba(47,107,255,.22)}',
    '.tg.on .sw{background:rgba(255,255,255,.35)}',
    '.tg.on .sw:after{transform:translateX(14px)}',
    '.ls{position:relative;display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 14px;border-radius:999px;background:#fff;font-weight:700;font-size:14px;box-shadow:0 8px 24px -8px rgba(15,23,42,.35),0 0 0 1px rgba(15,23,42,.08)}',
    '.ls .n{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#eef2ff;color:var(--c);font-size:12px;line-height:20px;text-align:center}',
    '.ls .n.done{background:var(--ok);color:#fff}',
    '.nudge{position:absolute;right:16px;top:calc(var(--top,16px) + 52px);max-width:260px;padding:10px 12px;border-radius:12px;background:#111827;color:#fff;font-size:13px;line-height:1.5;box-shadow:0 12px 30px -10px rgba(0,0,0,.5);pointer-events:auto;animation:in .3s ease both;z-index:6}',
    '.nudge:before{content:"";position:absolute;right:64px;top:-6px;width:12px;height:12px;background:#111827;transform:rotate(45deg)}',
    '.frame{position:absolute;inset:0;border:3px solid var(--c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6);opacity:0;transition:opacity .2s;pointer-events:none;z-index:1}',
    '.on-mode .frame{opacity:1}',
    '.hint{position:absolute;left:50%;top:14px;transform:translate(-50%,-8px);display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:8px 8px 8px 14px;border-radius:999px;background:#111827;color:#fff;font-size:13px;font-weight:600;box-shadow:0 10px 24px -8px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:5}',
    '.hint b{color:#9ec0ff;font-weight:700}',
    '.hint button{width:24px;height:24px;border-radius:999px;display:inline-grid;place-items:center;color:#cbd5e1}',
    '.on-mode .hint.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}',
    '.cursor-hint{position:absolute;left:0;top:0;padding:10px 14px;border:1px solid rgba(255,255,255,.2);border-radius:12px;background:#111827;color:#fff;font-size:14px;font-weight:700;line-height:1.5;white-space:nowrap;box-shadow:0 10px 28px -8px rgba(0,0,0,.5);pointer-events:none;visibility:hidden;z-index:5}',
    '.cursor-hint.show{visibility:visible}',
    '.cursor-hint b{color:#9ec0ff}',
    '@media(max-width:640px){.cursor-hint{display:none}}',
    '.hover{position:absolute;left:0;top:0;width:0;height:0;border:2px solid var(--c);background:var(--soft);border-radius:6px;opacity:0;pointer-events:none;transition:left .08s,top .08s,width .08s,height .08s,opacity .12s;z-index:2}',
    '.hover.show{opacity:1}',
    '.tag{position:absolute;left:0;top:0;max-width:280px;padding:3px 8px;border-radius:6px;background:var(--c);color:#fff;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .12s;z-index:2}',
    '.tag.show{opacity:1}',
    '.tag i{font-style:normal;font-weight:500;opacity:.85}',
    '.press{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;opacity:0;z-index:4}',
    '.press.show{opacity:1}',
    '.press circle{fill:none;stroke-width:4}',
    '.press .bg{stroke:rgba(255,255,255,.85)}',
    '.press .fg{stroke:var(--c);stroke-dasharray:151;stroke-dashoffset:151;transform:rotate(-90deg);transform-origin:28px 28px}',
    '.press.run .fg{transition:stroke-dashoffset linear;stroke-dashoffset:0}',
    '.pins{position:absolute;inset:0;pointer-events:none;z-index:3}',
    '.pin{position:absolute;left:0;top:0;width:30px;height:30px;margin:-30px 0 0 0;border-radius:15px 15px 15px 3px;background:var(--c);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;box-shadow:0 6px 14px -4px rgba(15,23,42,.55),0 0 0 2px #fff;pointer-events:auto;transition:transform .15s,opacity .2s;transform-origin:0 100%}',
    '.pin:hover,.pin.act{transform:scale(1.15)}',
    '.pin.done{background:var(--ok)}',
    '.pin.confirmed{background:#9ca3af}',
    '.pin .ck{position:absolute;right:-5px;top:-5px;width:16px;height:16px;border-radius:50%;background:#fff;color:var(--ok);display:grid;place-items:center;box-shadow:0 1px 3px rgba(0,0,0,.3)}',
    '.pin.confirmed .ck{color:#6b7280}',
    '.pin.hide{opacity:0;pointer-events:none}',
    '.pin.draft{background:#111827;animation:pulse 1.4s ease-out infinite}',
    '.card,.composer{position:absolute;width:340px;max-width:calc(100% - 24px);border-radius:16px;background:#fff;box-shadow:0 22px 50px -14px rgba(15,23,42,.45),0 0 0 1px rgba(15,23,42,.08);pointer-events:auto;z-index:7;animation:in .18s cubic-bezier(.2,.8,.2,1) both}',
    '.composer{padding:14px;max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain}',
    '.hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}',
    '.hd .t{flex:1;min-width:0;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.hd .t small{font-weight:600;color:var(--muted);font-size:12.5px;margin-left:4px}',
    '.x{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#9ca3af;flex:none}',
    '.x:hover{background:#f3f4f6;color:#111827}',
    'textarea,input{width:100%;font:inherit;font-size:14px;color:#111827;border:1px solid #d6dcea;border-radius:10px;padding:9px 11px;background:#fff;-webkit-user-select:text;user-select:text;cursor:text}',
    'textarea{min-height:92px;resize:vertical;line-height:1.55}',
    'input{margin-top:8px;height:38px}',
    '.env{display:flex;flex-wrap:wrap;gap:4px;margin-top:10px}',
    '.chip{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;background:#f3f4f6;color:#4b5563;font-size:11.5px;font-weight:600}',
    '.envnote{margin:6px 0 0;color:#9ca3af;font-size:11.5px}',
    '.acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin-top:12px}',
    '.btn{height:36px;padding:0 14px;border-radius:10px;font-weight:700;font-size:13.5px;border:1px solid #d6dcea;background:#fff;color:#374151}',
    '.btn:hover{background:#f6f8fc}',
    '.btn.pri{background:var(--c);border-color:var(--c);color:#fff}',
    '.btn.pri:hover{background:var(--c2)}',
    '.btn.okb{background:var(--ok);border-color:var(--ok);color:#fff}',
    '.btn[disabled]{opacity:.6;cursor:default}',
    '.card{padding:14px 14px 12px;max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain}',
    '.st{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:999px;font-size:11.5px;font-weight:800}',
    '.st.open{background:#eef2ff;color:var(--c)}',
    '.st.done{background:#dcfce7;color:#15803d}',
    '.st.confirmed{background:#f3f4f6;color:#6b7280}',
    '.body{margin:2px 0 0;white-space:pre-wrap;color:#111827;font-size:14px}',
    '.meta{margin-top:6px;color:var(--muted);font-size:12px}',
    '.reply{margin-top:10px;padding:9px 11px;border-radius:10px;background:#f0fdf4;color:#14532d;font-size:13px;white-space:pre-wrap}',
    '.reply b{display:block;font-size:11.5px;color:#15803d;margin-bottom:2px}',
    '.wait{margin-top:10px;font-size:12.5px;color:var(--muted)}',
    '.cmt{margin-top:10px}',
    '.cmt textarea{min-height:76px}',
    '.thread{display:flex;flex-direction:column;gap:8px;margin-top:10px}',
    '.msg{padding:9px 11px;border-radius:12px;background:#f6f8fc}',
    '.msg.tm{background:#f0fdf4}',
    '.msg .body{margin:0;font-size:13.5px}',
    '.who{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:3px;font-size:11.5px;font-weight:600;color:var(--muted)}',
    '.who b{color:#111827;font-weight:800}',
    '.msg.tm .who b{color:#15803d}',
    '.ab{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;font-size:10.5px;font-weight:800}',
    '.ab.done{background:#dcfce7;color:#15803d}',
    '.ab.reopen{background:#fee2e2;color:#b91c1c}',
    '.ab.confirm{background:#e5e7eb;color:#374151}',
    '.files{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.th{display:block;width:84px;height:64px;border-radius:8px;overflow:hidden;background:#e5e7eb;box-shadow:0 0 0 1px rgba(15,23,42,.08)}',
    '.th img{display:block;width:100%;height:100%;object-fit:cover}',
    '.vd{display:block;width:100%;max-height:190px;border-radius:8px;background:#000}',
    '.fl{display:inline-flex;align-items:center;gap:5px;max-width:100%;height:28px;padding:0 9px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px #d6dcea;color:#374151;font-size:12px;font-weight:600;text-decoration:none}',
    '.fl span{max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.fl em{font-style:normal;font-weight:500;color:var(--muted)}',
    '.box{margin-top:10px;padding:10px 11px;border-radius:12px;background:#ecfdf3;color:#14532d;font-size:13px;font-weight:600}',
    '.box.re{background:#fef2f2;color:#991b1b}',
    '.box.gray{background:#f3f4f6;color:#374151}',
    '.reply-ta{margin-top:10px}',
    '.reply-ta textarea{min-height:68px}',
    '.att{margin-top:8px}',
    '.drop{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 9px;border:1.5px dashed #c7d2fe;border-radius:10px;color:var(--muted);font-size:12px}',
    '.pick{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:8px;background:#eef2ff;color:var(--c);font-size:12.5px;font-weight:700}',
    '.ups{display:flex;flex-direction:column;gap:4px;margin-top:6px}',
    '.ups:empty{display:none}',
    '.up{position:relative;display:flex;align-items:center;gap:8px;height:30px;padding:0 6px 0 9px;border-radius:8px;background:#f6f8fc;font-size:12px;overflow:hidden}',
    '.up .pg{position:absolute;left:0;bottom:0;height:3px;background:var(--c);transition:width .2s}',
    '.up .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}',
    '.up .sz{color:var(--muted)}',
    '.up.ok .sz{color:var(--ok);font-weight:700}',
    '.up.err{background:#fef2f2;color:#b91c1c}',
    '.up.err .sz{color:#b91c1c}',
    '.up .rt{font-weight:700;color:var(--c)}',
    '.up .rm{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;color:#9ca3af}',
    '.up .rm:hover{background:#e5e7eb;color:#111827}',
    '.dropzone{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(47,107,255,.12);border:3px dashed var(--c);pointer-events:auto;z-index:10}',
    '.dropzone.show{display:flex}',
    '.dropzone b{padding:12px 18px;border-radius:999px;background:var(--c);color:#fff;font-size:15px;font-weight:800;box-shadow:0 12px 30px -10px rgba(47,107,255,.7);pointer-events:none}',
    '.item .rb{display:inline-flex;align-items:center;height:18px;padding:0 6px;margin-right:4px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:10.5px;font-weight:800;vertical-align:1px}',
    '.item .rb.gone{background:#f3f4f6;color:#4b5563}',
    '.ask{margin-top:10px;padding:9px 11px;border-radius:10px;background:#fef2f2;color:#991b1b;font-size:12.5px;font-weight:600}',
    '.del{margin-right:auto;height:36px;padding:0 10px;border-radius:10px;font-weight:700;font-size:12.5px;color:#9ca3af}',
    '.del:hover{color:#dc2626;background:#fef2f2}',
    '.btn.danger{background:#dc2626;border-color:#dc2626;color:#fff}',
    '.me{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;font-size:12px;color:var(--muted)}',
    '.me b{color:#111827;font-weight:800}',
    '.me input{margin-top:0}',
    '.chg{height:22px;padding:0 8px;border-radius:999px;background:#f3f4f6;color:#4b5563;font-size:11.5px;font-weight:700}',
    '.chg:hover{background:#e5e7eb;color:#111827}',
    '.namebg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.45);pointer-events:auto;z-index:11;animation:in .18s ease both}',
    '.namecard{width:360px;max-width:100%;padding:20px 18px 16px;border-radius:18px;background:#fff;box-shadow:0 24px 60px -18px rgba(15,23,42,.6),0 0 0 1px rgba(15,23,42,.08)}',
    '.namecard .t{font-weight:800;font-size:17px;color:#111827}',
    '.namecard p{margin:6px 0 12px;color:var(--muted);font-size:13px}',
    '.namecard input{margin-top:0;height:42px;font-size:15px}',
    '.team{display:inline-flex;align-items:center;height:20px;padding:0 7px;margin-left:6px;border-radius:999px;background:#111827;color:#fff;font-size:11px;font-weight:800;vertical-align:2px}',
    '.panel{position:absolute;right:12px;top:calc(var(--top,16px) + 54px);bottom:12px;width:380px;max-width:calc(100% - 24px);display:flex;flex-direction:column;border-radius:18px;background:#fff;box-shadow:0 24px 60px -18px rgba(15,23,42,.5),0 0 0 1px rgba(15,23,42,.08);pointer-events:auto;z-index:8;animation:in .2s cubic-bezier(.2,.8,.2,1) both;overflow:hidden}',
    '.panel .ph{display:flex;align-items:center;gap:8px;padding:14px 14px 8px}',
    '.panel .ph .t{flex:1;font-weight:800;font-size:16px}',
    '.tabs{display:flex;gap:4px;padding:0 10px 10px;border-bottom:1px solid #eef0f4;overflow-x:auto}',
    '.tab{flex:none;height:32px;padding:0 11px;border-radius:999px;font-weight:700;font-size:13px;color:#4b5563;background:#f3f4f6}',
    '.tab.on{background:#111827;color:#fff}',
    '.tab.done-tab.on{background:var(--ok)}',
    '.tab em{font-style:normal;opacity:.75;margin-left:3px}',
    '.list{flex:1;overflow-y:auto;padding:8px;overscroll-behavior:contain}',
    '.item{display:flex;gap:10px;width:100%;text-align:left;padding:10px;border-radius:12px;align-items:flex-start}',
    '.item:hover{background:#f6f8fc}',
    '.item .no{flex:none;width:28px;height:28px;border-radius:14px 14px 14px 3px;background:var(--c);color:#fff;font-size:12.5px;font-weight:800;display:grid;place-items:center}',
    '.item .no.done{background:var(--ok)}',
    '.item .no.confirmed{background:#9ca3af}',
    '.item .tx{flex:1;min-width:0}',
    '.item .bd{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;color:#111827}',
    '.item .mt{margin-top:3px;font-size:11.5px;color:var(--muted)}',
    '.item .go{flex:none;align-self:center;font-size:12px;font-weight:700;color:var(--c)}',
    '.empty{padding:28px 16px;text-align:center;color:var(--muted);font-size:13px}',
    '.pf{padding:10px 14px;border-top:1px solid #eef0f4;color:#9ca3af;font-size:11.5px}',
    '.spot{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .25s;z-index:4}',
    '.spot.show{opacity:1}',
    '.spot .sh{fill:rgba(15,23,42,.5)}',
    '.spot .rg{fill:none;stroke:var(--ok);stroke-width:3}',
    '.toast{position:absolute;left:50%;bottom:24px;transform:translate(-50%,10px);padding:10px 16px;border-radius:999px;background:#111827;color:#fff;font-size:13.5px;font-weight:600;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:9;white-space:nowrap}',
    '.toast.show{opacity:1;transform:translate(-50%,0)}',
    '.sheet{left:0!important;right:0;bottom:0;top:auto!important;width:auto;max-width:none;max-height:88%;overflow-y:auto;border-radius:18px 18px 0 0;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}',
    '.panel.sheet{top:auto!important;height:min(78vh,620px);bottom:0;right:0;left:0;width:auto;max-width:none;border-radius:18px 18px 0 0}',
    '@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(17,24,39,.45),0 0 0 2px #fff}100%{box-shadow:0 0 0 14px rgba(17,24,39,0),0 0 0 2px #fff}}',
    '@media (max-width:640px){.namebg{align-items:flex-start;padding-top:72px}.toast{bottom:84px}.bar{right:10px;max-width:calc(100% - 20px)}.tg{height:40px;padding:0 12px 0 10px;font-size:13px}.ls{height:40px;padding:0 12px;font-size:13px}.hb{width:40px;height:40px}.hint{top:auto;bottom:16px;transform:translate(-50%,8px)}.on-mode .hint.show{transform:translate(-50%,0)}.nudge{right:10px}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
  ].join('\n');

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function store(kind, key, value) {
    try {
      var s = kind === 'local' ? window.localStorage : window.sessionStorage;
      if (value === undefined) return s.getItem(key);
      if (value === null) s.removeItem(key); else s.setItem(key, value);
    } catch (e) {}
    return null;
  }

  function savedName() {
    return String(store('session', 'hffb-name') || store('local', 'hffb-name') || '').trim().slice(0, 40);
  }

  function saveName(name) {
    store('session', 'hffb-name', name || null);
    store('local', 'hffb-name', name || null);
  }

  function rememberedMode() {
    var since = parseInt(store('session', 'hffb-on'), 10);
    return since > 0 && Date.now() - since < MODE_KEEP_MS;
  }

  function normPath(p) {
    p = String(p || '/').split('#')[0].split('?')[0];
    p = p.replace(/index\.html?$/i, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function readOwn(key) {
    try { return JSON.parse(store('local', 'hffb-own:' + key) || '{}') || {}; } catch (e) { return {}; }
  }

  function isMobileWidth() { return window.innerWidth <= MOBILE_MAX; }
  function viewW() { return document.documentElement.clientWidth || window.innerWidth; }

  function textOf(n) {
    var t = (n.getAttribute && (n.getAttribute('aria-label') || n.getAttribute('alt') || n.getAttribute('placeholder') || n.getAttribute('title'))) || n.innerText || n.textContent || '';
    return t.replace(/\s+/g, ' ').trim();
  }

  function describe(n) {
    var tag = n.tagName.toLowerCase();
    var kind = KIND[tag] || (n.getAttribute('role') === 'button' ? '버튼' : '영역');
    var t = textOf(n);
    if (t.length > 18) t = t.slice(0, 18) + '…';
    return t && kind !== '그림' && kind !== '영상' ? kind + " '" + t + "'" : kind;
  }

  function selectorFor(n) {
    var esc2 = window.CSS && CSS.escape ? CSS.escape : function (s) { return s.replace(/[^a-zA-Z0-9_-]/g, '\\$&'); };
    if (n.id && document.querySelectorAll('#' + esc2(n.id)).length === 1) return '#' + esc2(n.id);
    var parts = [];
    for (var c = n; c && c.nodeType === 1 && c !== document.body && c !== document.documentElement; c = c.parentElement) {
      if (c.id && document.querySelectorAll('#' + esc2(c.id)).length === 1) {
        parts.unshift('#' + esc2(c.id));
        return parts.join(' > ');
      }
      var idx = 1;
      for (var s = c.previousElementSibling; s; s = s.previousElementSibling) if (s.tagName === c.tagName) idx++;
      parts.unshift(c.tagName.toLowerCase() + ':nth-of-type(' + idx + ')');
    }
    parts.unshift('body');
    return parts.join(' > ');
  }

  function similar(a, b) {
    a = (a || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    b = (b || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!b) return true;
    if (!a) return false;
    return a === b || a.indexOf(b.slice(0, 12)) === 0 || b.indexOf(a.slice(0, 12)) === 0;
  }

  function shortText(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    return t.length > 0 && t.length <= 60;
  }

  function spacedText(node) {
    var out = [];
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    for (var t = walker.nextNode(); t; t = walker.nextNode()) {
      var s = t.data.replace(/\s+/g, ' ').trim();
      if (s) out.push(s);
    }
    return out.join(' ');
  }

  function rowOf(n) {
    var own = textOf(n);
    for (var p = n.parentElement, i = 0; p && p !== document.body && i < 6; p = p.parentElement, i++) {
      if (spacedText(p).length > own.length + 1) return p;
    }
    return null;
  }

  function repeated(n) {
    var own = textOf(n);
    if (!own) return false;
    var all = document.getElementsByTagName(n.tagName);
    var count = 0;
    for (var i = 0; i < all.length && count < 2; i++) if (textOf(all[i]) === own) count++;
    return count > 1;
  }

  function contextOf(n) {
    var row = rowOf(n);
    if (!row) return '';
    var own = textOf(n).split(' ');
    var mine = spacedText(row).split(' ').filter(function (w) { return w.length > 1 && own.indexOf(w) === -1; });
    var seen = {};
    for (var r = row, k = 0; r.parentElement && r.parentElement !== document.body && k < 3; r = r.parentElement, k++) {
      var others = Array.prototype.filter.call(r.parentElement.children, function (c) { return c !== r && c.tagName === r.tagName; });
      if (!others.length) continue;
      others.forEach(function (c) { spacedText(c).split(' ').forEach(function (w) { seen[w] = true; }); });
      break;
    }
    var picked = mine.filter(function (w) { return !seen[w]; }).slice(0, 2);
    return (picked.length ? picked : mine.slice(0, 2)).join(' ').slice(0, 80);
  }

  function folded(n) {
    var d = n.closest('details:not([open])');
    if (!d) return false;
    var s = d.querySelector('summary');
    return !s || !s.contains(n);
  }

  function pressed(n) {
    return n.getAttribute('aria-pressed') === 'true' || n.getAttribute('aria-selected') === 'true';
  }

  function openTabs() {
    var picks = [];
    var groups = [];
    Array.prototype.forEach.call(document.querySelectorAll('[role="tab"],button[aria-pressed]'), function (n) {
      var p = n.parentElement;
      if (!p || groups.indexOf(p) !== -1 || picks.length >= 5) return;
      groups.push(p);
      var group = Array.prototype.filter.call(p.children, function (c) { return c.getAttribute('role') === 'tab' || (c.tagName === 'BUTTON' && c.hasAttribute('aria-pressed')); });
      var on = group.filter(pressed);
      if (group.length >= 2 && on.length === 1 && textOf(on[0])) picks.push(textOf(on[0]).slice(0, 40));
    });
    return picks;
  }

  function tabButton(pick) {
    var list = document.querySelectorAll('[role="tab"],button[aria-pressed]');
    for (var i = 0; i < list.length; i++) {
      var t = textOf(list[i]);
      if (!pressed(list[i]) && (t === pick || (pick.length >= 4 && t.indexOf(pick) === 0))) return list[i];
    }
    return null;
  }

  function whereOf(n, tabs) {
    var parts = [];
    var add = function (t) {
      t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (t && parts.indexOf(t) === -1) parts.push(t);
    };
    var h1 = document.querySelector('h1');
    if (h1) add(textOf(h1));
    tabs.forEach(add);
    var dialog = n.closest('[role="dialog"],dialog,[aria-modal="true"]');
    var head = dialog && dialog.querySelector('h1,h2,h3');
    if (head) add(textOf(head));
    for (var p = n.parentElement, i = 0; p && p !== document.body && i < 8; p = p.parentElement, i++) {
      var h = p.querySelector('h2,h3,h4');
      if (h && !h.contains(n) && textOf(h)) { add(textOf(h)); break; }
    }
    return parts.join(' › ').slice(0, 200);
  }

  function waitFor(test, ms) {
    var start = Date.now();
    return new Promise(function (resolve) {
      (function tick() {
        if (test()) { resolve(true); return; }
        if (Date.now() - start > ms) { resolve(false); return; }
        setTimeout(tick, 100);
      })();
    });
  }

  function inRow(n, item) {
    if (!item.anchor_context) return true;
    var row = rowOf(n);
    var text = row ? spacedText(row) : '';
    return item.anchor_context.split(' ').every(function (w) { return text.indexOf(w) !== -1; });
  }

  function markedFor(item) {
    var no = String(item.number == null ? '' : item.number).replace(/[^0-9]/g, '');
    if (!no) return null;
    var all = document.querySelectorAll('[data-hffb-pin~="' + no + '"]');
    for (var i = 0; i < all.length; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.width || r.height) return all[i];
    }
    return all[0] || null;
  }

  function findAnchor(item) {
    var mark = markedFor(item);
    if (mark) {
      item._edited = item.anchor_text && !similar(textOf(mark), item.anchor_text) ? textOf(mark) : null;
      return mark;
    }
    var hit = null;
    var edited = null;
    if (item.selector) {
      try { hit = document.querySelector(item.selector); } catch (e) { hit = null; }
      if (hit && item.anchor_tag && hit.tagName.toLowerCase() !== item.anchor_tag) hit = null;
      if (hit && !inRow(hit, item)) hit = null;
      if (hit && item.anchor_text && !similar(textOf(hit), item.anchor_text)) {
        if (shortText(textOf(hit)) && shortText(item.anchor_text)) edited = hit;
        hit = null;
      }
    }
    if (!hit && item.anchor_tag && item.anchor_text) {
      var all = document.getElementsByTagName(item.anchor_tag);
      var best = null;
      var bestD = Infinity;
      for (var i = 0; i < all.length; i++) {
        if (textOf(all[i]).slice(0, 40) !== String(item.anchor_text).slice(0, 40)) continue;
        if (!inRow(all[i], item)) continue;
        var r = all[i].getBoundingClientRect();
        var d = item.doc_y != null ? Math.abs(r.top + window.scrollY - item.doc_y) : 0;
        if (d < bestD) { bestD = d; best = all[i]; }
      }
      hit = best;
    }
    item._edited = !hit && edited ? textOf(edited) : null;
    return hit || edited;
  }

  function detectEnv() {
    var ua = navigator.userAgent || '';
    var touch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    var os = '';
    var osv = '';
    var m;
    if (/iPhone|iPod/.test(ua)) { os = 'iOS'; m = ua.match(/OS (\d+)[_.](\d+)/); if (m) osv = m[1] + '.' + m[2]; }
    else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) { os = 'iPadOS'; m = ua.match(/OS (\d+)[_.](\d+)/) || ua.match(/Version\/(\d+)\.(\d+)/); if (m) osv = m[1] + '.' + m[2]; }
    else if (/Android/.test(ua)) { os = 'Android'; m = ua.match(/Android (\d+(?:\.\d+)?)/); if (m) osv = m[1]; }
    else if (/Windows NT/.test(ua)) { os = 'Windows'; osv = /Windows NT 10/.test(ua) ? '10' : ''; }
    else if (/CrOS/.test(ua)) os = 'ChromeOS';
    else if (/Mac OS X/.test(ua)) { os = 'macOS'; m = ua.match(/Mac OS X (\d+)[_.](\d+)/); if (m) osv = m[1] + '.' + m[2]; }
    else if (/Linux/.test(ua)) os = 'Linux';

    var browser = '';
    var bv = '';
    var inApp = '';
    var rules = [
      [/KAKAOTALK\/?\s?([\d.]+)?/i, 'KakaoTalk', true],
      [/NAVER\(inapp[^)]*\)|NAVER\/([\d.]+)/i, 'Naver App', true],
      [/Instagram\s?([\d.]+)?/i, 'Instagram', true],
      [/FBAN|FBAV\/([\d.]+)/i, 'Facebook', true],
      [/Line\/([\d.]+)/, 'LINE', true],
      [/DaumApps\/([\d.]+)/i, 'Daum App', true],
      [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'],
      [/Whale\/([\d.]+)/, 'Whale'],
      [/(?:Edg|EdgA|EdgiOS)\/([\d.]+)/, 'Edge'],
      [/(?:OPR|OPiOS)\/([\d.]+)/, 'Opera'],
      [/(?:Firefox|FxiOS)\/([\d.]+)/, 'Firefox'],
      [/CriOS\/([\d.]+)/, 'Chrome'],
      [/Chrome\/([\d.]+)/, 'Chrome'],
      [/Version\/([\d.]+).*Safari/, 'Safari']
    ];
    for (var i = 0; i < rules.length; i++) {
      m = ua.match(rules[i][0]);
      if (m) {
        browser = rules[i][1];
        bv = m[1] ? String(m[1]).split('.').slice(0, 2).join('.') : '';
        if (rules[i][2]) inApp = browser;
        break;
      }
    }
    if (!browser && /Safari/.test(ua)) browser = 'Safari';

    var uad = navigator.userAgentData;
    var device = 'pc';
    if (os === 'iPadOS' || (os === 'Android' && !/Mobile/.test(ua))) device = 'tablet';
    else if (/Mobi|iPhone|iPod/.test(ua) || (uad && uad.mobile)) device = 'mobile';

    var vw = window.innerWidth;
    return {
      device: device,
      layout: vw <= MOBILE_MAX ? 'mobile' : vw <= 1024 ? 'tablet' : 'pc',
      os: os,
      os_version: osv,
      browser: browser,
      browser_version: bv,
      in_app: inApp || null,
      viewport_w: vw,
      viewport_h: window.innerHeight,
      screen_w: screen.width,
      screen_h: screen.height,
      dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
      lang: (navigator.language || '').slice(0, 20),
      tz: (Intl.DateTimeFormat && Intl.DateTimeFormat().resolvedOptions().timeZone) || '',
      touch: !!touch
    };
  }

  function envChips(env) {
    if (!env) return [];
    var out = [];
    if (env.device) out.push(DEVICE_KO[env.device] || env.device);
    if (env.os) out.push((OS_KO[env.os] || env.os) + (env.os_version ? ' ' + env.os_version : ''));
    if (env.browser) out.push((BROWSER_KO[env.browser] || env.browser) + (env.browser_version && !env.in_app ? ' ' + env.browser_version.split('.')[0] : ''));
    if (env.viewport_w) out.push(env.viewport_w + '×' + env.viewport_h + ' · ' + (LAYOUT_KO[env.layout] || ''));
    return out;
  }

  function when(s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d.getTime())) return s;
    var diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return '방금';
    if (diff < 3600) return Math.floor(diff / 60) + '분 전';
    if (diff < 86400) return Math.floor(diff / 3600) + '시간 전';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }

  function sizeText(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return Math.round(n / 107374182.4) / 10 + 'GB';
    if (n >= 1048576) return Math.round(n / 104857.6) / 10 + 'MB';
    return Math.max(1, Math.round(n / 1024)) + 'KB';
  }

  function hasFiles(e) {
    var t = e.dataTransfer && e.dataTransfer.types;
    return !!t && Array.prototype.indexOf.call(t, 'Files') !== -1;
  }

  function koreanMessage(j) {
    var m = j && !(j instanceof Error) && j.message;
    return typeof m === 'string' && /[가-힣]/.test(m) ? m : '';
  }

  function fileChip(f) {
    return '<a class="fl" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + ICON_CLIP + '<span>' + esc(f.name) + '</span><em>' + sizeText(f.size) + '</em></a>';
  }

  function filesHtml(files) {
    if (!files || !files.length) return '';
    return '<div class="files">' + files.map(function (f) {
      if (f.kind === 'image') return '<a class="th" href="' + esc(f.url) + '" target="_blank" rel="noopener" title="' + esc(f.name) + '"><img src="' + esc(f.url) + '" alt="' + esc(f.name) + '" loading="lazy"></a>';
      if (f.kind === 'video') return '<video class="vd" src="' + esc(f.url) + '" controls preload="metadata" playsinline></video>' + fileChip(f);
      return fileChip(f);
    }).join('') + '</div>';
  }

  function Feedback(opts) {
    this.api = (opts.api || DEFAULT_API).replace(/\/+$/, '');
    this.key = opts.key;
    this.top = parseInt(opts.top, 10) || 16;
    this.hideSel = opts.hide || '';
    this.teamKey = store('local', 'hffb-team:' + this.key) || null;
    this.team = false;
    this.own = readOwn(this.key);
    this.cursorHintEnabled = !!opts.cursorHint;
    this.hasPosted = store('local', 'hffb-posted:' + this.key) === '1' || Object.keys(this.own).length > 0;
    if (this.cursorHintEnabled && this.hasPosted) store('local', 'hffb-posted:' + this.key, '1');
    this.name = savedName();
    if (this.name) saveName(this.name);
    this.items = [];
    this.on = rememberedMode();
    this.barHidden = store('local', 'hffb-bar-hidden:' + this.key) === '1';
    var dockAt = parseFloat(store('local', 'hffb-dock:' + this.key));
    this.dockAt = dockAt >= 0 && dockAt <= 1 ? dockAt : 0.5;
    this.tab = null;
    this.env = detectEnv();
    this.hoverEl = null;
    this.press = null;
    this.suppressClickUntil = 0;
    this.openCard = null;
    this.composing = null;
    this.raf = 0;
    this.build();
    this.bind();
    this.applyMode();
    this.positionDock();
    this.load();
    this.refineOs();
  }

  Feedback.prototype.refineOs = function () {
    var self = this;
    var uad = navigator.userAgentData;
    if (!uad || !uad.getHighEntropyValues || self.env.os !== 'Windows') return;
    uad.getHighEntropyValues(['platformVersion']).then(function (v) {
      var major = parseInt(String(v.platformVersion || '0').split('.')[0], 10);
      self.env.os_version = major >= 13 ? '11' : '10';
    }).catch(function () {});
  };

  Feedback.prototype.build = function () {
    var host = el('div');
    host.id = 'hffb-host';
    host.setAttribute('style', 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;');
    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var style = el('style');
    style.textContent = CSS;
    shadow.appendChild(style);
    var root = el('div', 'root');
    root.style.setProperty('--top', this.top + 'px');
    shadow.appendChild(root);

    var global = el('style');
    global.id = 'hffb-global';
    global.textContent = 'html.hffb-on body,html.hffb-on body *{cursor:' + CURSOR + '!important}' +
      'html.hffb-on input,html.hffb-on textarea{cursor:text!important}' +
      'html.hffb-on body{-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important}' +
      (this.hideSel ? 'html.hffb-on ' + this.hideSel.split(',').join(',html.hffb-on ') + '{display:none!important}' : '');
    document.head.appendChild(global);

    root.innerHTML =
      '<div class="frame"></div>' +
      '<div class="hint"><span></span><button type="button" aria-label="안내 닫기">' + ICON_X + '</button></div>' +
      '<div class="cursor-hint" aria-hidden="true"><b>마우스 오른쪽 클릭</b>으로 피드백을 남겨 주세요</div>' +
      '<div class="hover"></div><div class="tag"></div>' +
      '<svg class="spot" aria-hidden="true"><path class="sh" fill-rule="evenodd"></path><path class="rg"></path></svg>' +
      '<div class="pins"></div>' +
      '<svg class="press" viewBox="0 0 56 56" aria-hidden="true"><circle class="bg" cx="28" cy="28" r="24"></circle><circle class="fg" cx="28" cy="28" r="24"></circle></svg>' +
      '<div class="bar' + (this.barHidden ? ' away' : '') + '"><button type="button" class="tg" aria-pressed="false"><span class="ic">' + ICON_PIN + '</span><span class="lb">피드백 남기기</span><span class="sw" aria-hidden="true"></span></button>' +
      '<button type="button" class="ls" aria-label="피드백 목록">' + ICON_LIST + '<span>목록</span><span class="n" hidden>0</span></button>' +
      '<button type="button" class="hb" aria-label="피드백 단추 숨기기" title="단추 숨기기">' + ICON_TUCK + '</button></div>' +
      '<button type="button" class="dock' + (this.barHidden ? ' show' : '') + '" aria-label="피드백 단추 보이기" title="단추 보이기 · 위아래로 끌어 옮길 수 있어요"><span class="dot" hidden></span>' + ICON_PIN + ICON_BACK + '</button>' +
      '<div class="toast" role="status" aria-live="polite"></div>' +
      '<div class="dropzone" aria-hidden="true"><b>여기에 놓으면 첨부돼요</b></div>';

    document.body.appendChild(host);
    this.host = host;
    this.shadow = shadow;
    this.root = root;
    this.q = function (s) { return root.querySelector(s); };
    this.ui = {
      hint: this.q('.hint'), hintText: this.q('.hint span'), hover: this.q('.hover'), tag: this.q('.tag'),
      cursorHint: this.q('.cursor-hint'),
      pins: this.q('.pins'), press: this.q('.press'), tg: this.q('.tg'), tgLabel: this.q('.tg .lb'),
      bar: this.q('.bar'), ls: this.q('.ls'), lsN: this.q('.ls .n'), hb: this.q('.hb'), dock: this.q('.dock'), dockDot: this.q('.dock .dot'),
      toast: this.q('.toast'), spot: this.q('.spot'),
      spotSh: this.q('.spot .sh'), spotRg: this.q('.spot .rg'), dropzone: this.q('.dropzone')
    };
  };

  Feedback.prototype.isOurs = function (e) {
    var path = e.composedPath ? e.composedPath() : [];
    return path.indexOf(this.host) !== -1 || e.target === this.host;
  };

  Feedback.prototype.bind = function () {
    var self = this;
    var ui = this.ui;
    ui.tg.addEventListener('click', function () { self.setMode(!self.on); });
    ui.ls.addEventListener('click', function () { self.openPanel(); });
    ui.hb.addEventListener('click', function () { self.setBarHidden(true); });
    this.bindDock();
    this.q('.hint button').addEventListener('click', function () {
      ui.hint.classList.remove('show');
      store('session', 'hffb-hint', 'off');
    });

    document.addEventListener('pointermove', function (e) {
      if (!self.on || e.pointerType !== 'mouse' || self.composing) { self.showCursorHint(null); return; }
      if (self.isOurs(e)) { self.showHover(null); self.showCursorHint(null); return; }
      var target = self.pick(e.clientX, e.clientY);
      self.showHover(target);
      self.showCursorHint(target ? { x: e.clientX, y: e.clientY } : null);
    }, true);

    document.addEventListener('mouseleave', function () { if (!self.composing) self.showHover(null); self.showCursorHint(null); });
    window.addEventListener('blur', function () { self.showCursorHint(null); });
    window.addEventListener('storage', function (e) {
      if (e.key === 'hffb-posted:' + self.key && e.newValue === '1') {
        self.hasPosted = true;
        self.showCursorHint(null);
      }
      if (e.key === 'hffb-bar-hidden:' + self.key && (e.newValue === '1') !== self.barHidden) {
        self.barHidden = e.newValue === '1';
        self.applyBarHidden();
      }
    });

    document.addEventListener('contextmenu', function (e) {
      if (!self.on || self.isOurs(e)) return;
      e.preventDefault();
      if (self.press) {
        if (self.press.fired) return;
        clearTimeout(self.press.timer);
        self.press.fired = true;
        self.ui.press.classList.remove('show', 'run');
        self.suppressClickUntil = Date.now() + 900;
      }
      var target = self.pick(e.clientX, e.clientY);
      if (target) self.compose(target, e.clientX, e.clientY);
    }, true);

    document.addEventListener('pointerdown', function (e) {
      if (!self.on || e.pointerType === 'mouse' || self.isOurs(e)) return;
      self.showCursorHint(null);
      self.startPress(e);
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!self.press) return;
      if (Math.hypot(e.clientX - self.press.x, e.clientY - self.press.y) > MOVE_TOLERANCE) self.cancelPress();
    }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) {
      document.addEventListener(t, function () { if (self.press && !self.press.fired) self.cancelPress(); }, true);
    });
    window.addEventListener('click', function (e) {
      if (Date.now() < self.suppressClickUntil && !self.isOurs(e)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    document.addEventListener('selectstart', function (e) {
      if (self.on && !self.isOurs(e) && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) e.preventDefault();
    }, true);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (self.nameBox) self.dismissName();
      else if (self.composing) self.closeComposer();
      else if (self.openCard) self.closeCard();
      else if (self.panel) self.closePanel();
      else if (self.on) self.setMode(false);
    });

    window.addEventListener('pagehide', function () {
      if (self.on) store('session', 'hffb-on', String(Date.now()));
    });

    window.addEventListener('scroll', function () { self.schedule(); }, true);
    window.addEventListener('resize', function () {
      self.showCursorHint(null);
      self.env.viewport_w = window.innerWidth;
      self.env.viewport_h = window.innerHeight;
      self.env.layout = window.innerWidth <= MOBILE_MAX ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'pc';
      self.positionDock();
      self.schedule();
    });
    setInterval(function () { if (self.on || self.spotEl) self.schedule(); }, 400);
    window.addEventListener('hashchange', function () { self.focusFromHash(); });

    document.addEventListener('dragenter', function (e) {
      if (self.dropBox && hasFiles(e)) self.showDrop();
    }, true);
    ui.dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      self.showDrop();
    });
    ui.dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      self.hideDrop();
      if (self.dropBox && e.dataTransfer) self.dropBox.add(e.dataTransfer.files);
    });
  };

  Feedback.prototype.bindDock = function () {
    var self = this;
    var dock = this.ui.dock;
    var drag = null;
    var skipClickUntil = 0;
    var saveSpot = function () { store('local', 'hffb-dock:' + self.key, self.dockAt.toFixed(3)); };
    dock.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = { id: e.pointerId, y: e.clientY, from: dock.offsetTop + dock.offsetHeight / 2, moved: false };
      try { dock.setPointerCapture(e.pointerId); } catch (err) {}
    });
    dock.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientY - drag.y) < 6) return;
      drag.moved = true;
      dock.classList.add('drag');
      self.moveDock(drag.from + e.clientY - drag.y);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      dock.addEventListener(t, function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.moved) {
          skipClickUntil = Date.now() + 400;
          saveSpot();
        }
        drag = null;
        dock.classList.remove('drag');
      });
    });
    dock.addEventListener('click', function () {
      if (Date.now() < skipClickUntil) return;
      self.setBarHidden(false);
    });
    dock.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      self.moveDock(dock.offsetTop + dock.offsetHeight / 2 + (e.key === 'ArrowUp' ? -32 : 32));
      saveSpot();
    });
  };

  Feedback.prototype.setBarHidden = function (hidden) {
    var ui = this.ui;
    var focused = this.shadow.activeElement;
    this.barHidden = !!hidden;
    store('local', 'hffb-bar-hidden:' + this.key, this.barHidden ? '1' : null);
    this.applyBarHidden();
    if (this.barHidden) {
      if (focused === ui.hb) ui.dock.focus();
      this.toast('오른쪽 끝 탭을 누르면 다시 보여요');
    } else {
      if (focused === ui.dock) ui.hb.focus();
      this.showNudge();
    }
  };

  Feedback.prototype.applyBarHidden = function () {
    var ui = this.ui;
    ui.bar.classList.toggle('away', this.barHidden);
    ui.dock.classList.toggle('show', this.barHidden);
    ui.hint.classList.toggle('show', this.on && !this.barHidden && store('session', 'hffb-hint') !== 'off');
    if (!this.barHidden) return;
    this.closePanel();
    this.hideNudge();
    this.positionDock();
  };

  Feedback.prototype.moveDock = function (center) {
    this.dockAt = clamp(center / (window.innerHeight || 1), 0, 1);
    this.positionDock();
  };

  Feedback.prototype.positionDock = function () {
    var dock = this.ui.dock;
    var h = dock.offsetHeight || 56;
    var vh = window.innerHeight;
    dock.style.top = clamp(Math.round(this.dockAt * vh - h / 2), 8, Math.max(8, vh - h - 8)) + 'px';
  };

  Feedback.prototype.showDrop = function () {
    var self = this;
    this.ui.dropzone.classList.add('show');
    clearTimeout(this.dropTimer);
    this.dropTimer = setTimeout(function () { self.hideDrop(); }, 450);
  };

  Feedback.prototype.hideDrop = function () {
    clearTimeout(this.dropTimer);
    this.ui.dropzone.classList.remove('show');
  };

  Feedback.prototype.attachBox = function (wrap) {
    var self = this;
    var list = [];
    wrap.innerHTML = '<div class="drop"><button type="button" class="pick">' + ICON_CLIP + '파일 첨부</button><span>끌어다 놓거나 붙여 넣어도 돼요 · 파일당 1GB</span></div><div class="ups"></div>';
    var input = el('input');
    input.type = 'file';
    input.multiple = true;
    input.hidden = true;
    wrap.appendChild(input);
    var ups = wrap.querySelector('.ups');

    var start = function (entry) {
      entry.error = null;
      entry.pct = 0;
      var xhr = new XMLHttpRequest();
      entry.xhr = xhr;
      xhr.open('POST', self.api + '/' + encodeURIComponent(self.key) + '/files');
      var h = self.headers();
      Object.keys(h).forEach(function (k) { xhr.setRequestHeader(k, h[k]); });
      xhr.upload.onprogress = function (e) {
        if (!e.lengthComputable) return;
        entry.pct = e.loaded / e.total;
        render();
      };
      xhr.onload = function () {
        var j = null;
        try { j = JSON.parse(xhr.responseText); } catch (err) { j = null; }
        if (xhr.status >= 200 && xhr.status < 300 && j && j.data && j.data.token) entry.token = j.data.token;
        else entry.error = koreanMessage(j) || (xhr.status === 413 ? '1GB가 넘어서 못 올렸어요' : '올리지 못했어요');
        entry.xhr = null;
        render();
      };
      xhr.onerror = function () {
        entry.xhr = null;
        entry.error = '올리지 못했어요';
        render();
      };
      var fd = new FormData();
      fd.append('file', entry.file, entry.file.name || 'file');
      xhr.send(fd);
    };

    var render = function () {
      ups.innerHTML = list.map(function (e, i) {
        var pct = Math.round((e.pct || 0) * 100);
        var state = e.token ? ' ok' : e.error ? ' err' : '';
        var note = e.error ? esc(e.error) : sizeText(e.file.size) + ' · ' + (e.token ? '올렸어요' : pct >= 100 ? '마무리 중' : pct + '%');
        return '<div class="up' + state + '" data-i="' + i + '"><span class="nm">' + esc(e.file.name || '파일') + '</span><span class="sz">' + note + '</span>' +
          (e.error ? '<button type="button" class="rt">다시</button>' : '') +
          '<button type="button" class="rm" aria-label="첨부 빼기">' + ICON_X + '</button>' +
          (state ? '' : '<span class="pg" style="width:' + pct + '%"></span>') + '</div>';
      }).join('');
      Array.prototype.forEach.call(ups.querySelectorAll('.up'), function (row) {
        var entry = list[parseInt(row.getAttribute('data-i'), 10)];
        row.querySelector('.rm').addEventListener('click', function () {
          if (entry.xhr) entry.xhr.abort();
          list.splice(list.indexOf(entry), 1);
          render();
        });
        var retry = row.querySelector('.rt');
        if (retry) retry.addEventListener('click', function () { start(entry); render(); });
      });
      if (self.composing && self.composing.box === box) self.anchorCard(self.composing.card, self.composing.x, self.composing.y);
      else if (self.card) self.positionCard();
    };

    var box = {
      add: function (files) {
        Array.prototype.forEach.call(files || [], function (f) {
          if (list.length >= MAX_FILES) { self.toast('한 번에 ' + MAX_FILES + '개까지 올릴 수 있어요'); return; }
          if (f.size > MAX_FILE_BYTES) { self.toast('1GB가 넘는 파일은 올릴 수 없어요 · ' + (f.name || '파일')); return; }
          var entry = { file: f };
          list.push(entry);
          start(entry);
        });
        render();
      },
      tokens: function () { return list.filter(function (e) { return e.token; }).map(function (e) { return e.token; }); },
      busy: function () { return list.some(function (e) { return !e.token && !e.error; }); },
      failed: function () { return list.some(function (e) { return !!e.error; }); },
      destroy: function () {
        list.forEach(function (e) { if (e.xhr) e.xhr.abort(); });
        list = [];
      }
    };
    wrap.querySelector('.pick').addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () {
      box.add(input.files);
      input.value = '';
    });
    return box;
  };

  Feedback.prototype.pasteInto = function (ta, box) {
    ta.addEventListener('paste', function (e) {
      var files = e.clipboardData && e.clipboardData.files;
      if (!files || !files.length) return;
      box.add(files);
      if (!e.clipboardData.getData('text')) e.preventDefault();
    });
  };

  Feedback.prototype.pick = function (x, y) {
    var stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    var n = null;
    for (var i = 0; i < stack.length; i++) {
      if (stack[i] === this.host) return null;
      if (stack[i] && stack[i].nodeType === 1) { n = stack[i]; break; }
    }
    if (!n || n === document.body || n === document.documentElement) return null;
    var best = n.closest ? n.closest(MEANINGFUL) : null;
    if (best && best !== document.body) {
      var r = best.getBoundingClientRect();
      if (r.width * r.height < window.innerWidth * window.innerHeight * 0.7) n = best;
    }
    if (n.tagName && n.tagName.toLowerCase() === 'svg' && n.parentElement && n.parentElement.closest('a,button')) n = n.parentElement.closest('a,button');
    return n;
  };

  Feedback.prototype.showCursorHint = function (point) {
    var hint = this.ui.cursorHint;
    if (!point || !this.cursorHintEnabled || !this.on || this.hasPosted || isMobileWidth() || this.composing || this.nameBox || this.openCard || this.panel) {
      hint.classList.remove('show');
      return;
    }
    var w = hint.offsetWidth;
    var h = hint.offsetHeight;
    var left = point.x + 18;
    var top = point.y + 24;
    if (left + w > viewW() - 12) left = point.x - w - 18;
    if (top + h > window.innerHeight - 12) top = point.y - h - 18;
    hint.style.left = clamp(left, 12, Math.max(12, viewW() - w - 12)) + 'px';
    hint.style.top = clamp(top, 12, Math.max(12, window.innerHeight - h - 12)) + 'px';
    hint.classList.add('show');
  };

  Feedback.prototype.showHover = function (n) {
    var ui = this.ui;
    this.hoverEl = n;
    if (!n) {
      ui.hover.classList.remove('show');
      ui.tag.classList.remove('show');
      return;
    }
    var r = n.getBoundingClientRect();
    ui.hover.style.left = (r.left - 3) + 'px';
    ui.hover.style.top = (r.top - 3) + 'px';
    ui.hover.style.width = (r.width + 6) + 'px';
    ui.hover.style.height = (r.height + 6) + 'px';
    ui.hover.classList.add('show');
    var mobile = isMobileWidth() || this.env.touch && !matchMedia('(hover:hover)').matches;
    ui.tag.innerHTML = esc(describe(n)) + ' <i>· ' + (mobile ? '꾹 눌러서 피드백' : '우클릭해서 피드백') + '</i>';
    var tagTop = r.top - 26;
    if (tagTop < 4) tagTop = r.bottom + 6 < window.innerHeight - 30 && r.height < 120 ? r.bottom + 6 : Math.max(r.top + 6, 6);
    var tw = ui.tag.offsetWidth;
    var tagLeft = r.left - 3 + tw > viewW() - 4 ? r.right + 3 - tw : r.left - 3;
    ui.tag.style.left = clamp(tagLeft, 4, Math.max(4, viewW() - tw - 4)) + 'px';
    ui.tag.style.top = clamp(tagTop, 4, window.innerHeight - 30) + 'px';
    ui.tag.classList.add('show');
  };

  Feedback.prototype.startPress = function (e) {
    var self = this;
    var target = this.pick(e.clientX, e.clientY);
    if (!target) return;
    this.cancelPress();
    this.showHover(target);
    var press = { x: e.clientX, y: e.clientY, target: target, fired: false };
    var ring = this.ui.press;
    ring.style.left = e.clientX + 'px';
    ring.style.top = e.clientY + 'px';
    ring.classList.remove('run');
    ring.classList.add('show');
    var fg = ring.querySelector('.fg');
    fg.style.transitionDuration = LONG_PRESS_MS + 'ms';
    void ring.getBoundingClientRect();
    ring.classList.add('run');
    press.timer = setTimeout(function () {
      press.fired = true;
      ring.classList.remove('show', 'run');
      if (navigator.vibrate) navigator.vibrate(12);
      self.suppressClickUntil = Date.now() + 900;
      self.compose(press.target, press.x, press.y);
      setTimeout(function () { if (self.press === press) self.press = null; }, 900);
    }, LONG_PRESS_MS);
    this.press = press;
  };

  Feedback.prototype.cancelPress = function () {
    if (!this.press) return;
    clearTimeout(this.press.timer);
    this.ui.press.classList.remove('show', 'run');
    if (!this.press.fired && !this.composing) this.showHover(null);
    this.press = null;
  };

  Feedback.prototype.setMode = function (on) {
    this.on = !!on;
    store('session', 'hffb-on', this.on ? String(Date.now()) : null);
    this.applyMode();
    if (!this.on) {
      if (this.nameRequired) this.closeName(true);
      this.closeComposer();
      this.closeCard();
      this.showHover(null);
    } else {
      this.hideNudge();
      if (!this.name) {
        // '나중에'가 있는 창을 연 채 키보드로 모드를 켰으면 이름이 필수인 창으로 다시 연다
        if (this.nameBox && !this.nameRequired) this.closeName(false);
        this.askName();
      }
    }
  };

  Feedback.prototype.applyMode = function () {
    var ui = this.ui;
    if (!this.on) this.showCursorHint(null);
    document.documentElement.classList.toggle('hffb-on', this.on);
    this.root.classList.toggle('on-mode', this.on);
    ui.tg.classList.toggle('on', this.on);
    ui.tg.setAttribute('aria-pressed', this.on ? 'true' : 'false');
    ui.tgLabel.textContent = this.on ? '피드백 모드 켜짐' : '피드백 남기기';
    ui.dock.classList.toggle('on', this.on);
    ui.dock.setAttribute('aria-label', this.on ? '피드백 모드 켜짐 · 단추 보이기' : '피드백 단추 보이기');
    var touchFirst = isMobileWidth() || (this.env.touch && !matchMedia('(hover:hover)').matches);
    ui.hintText.innerHTML = touchFirst
      ? '<b>꾹 누르면</b> 그 자리에 피드백을 남겨요 · 탭은 평소처럼 돼요'
      : '<b>우클릭하면</b> 그 자리에 피드백을 남겨요 · 클릭은 평소처럼 돼요';
    ui.hint.classList.toggle('show', this.on && !this.barHidden && store('session', 'hffb-hint') !== 'off');
    this.renderPins();
  };

  Feedback.prototype.headers = function (extra, json) {
    var h = { Accept: 'application/json' };
    if (json) h['Content-Type'] = 'application/json';
    if (this.teamKey) h['X-HFFB-Team'] = this.teamKey;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  };

  Feedback.prototype.load = function () {
    var self = this;
    return fetch(this.api + '/' + encodeURIComponent(this.key), { headers: this.headers() })
      .then(function (r) {
        if (r.status === 403 || r.status === 404) self.disable(r.status);
        return r.ok ? r.json() : Promise.reject(r);
      })
      .then(function (j) {
        self.items = (j.data && j.data.items) || [];
        self.siteName = j.data && j.data.site && j.data.site.name;
        self.team = !!(j.data && j.data.team);
        if (self.teamKey && !self.team) {
          store('local', 'hffb-team:' + self.key, null);
          self.teamKey = null;
        }
        self.pruneOwn();
        self.renderCount();
        self.renderPins();
        if (self.panel) self.renderPanel();
        self.focusFromHash();
        if (!self.greet()) self.showNudge();
      })
      .catch(function () {});
  };

  // 피드백 모드가 켜진 채 열었으면(초대 링크, 팀 링크, 켠 채로 넘어온 화면) 앞서 '나중에'를 눌렀어도 다시 묻는다
  Feedback.prototype.greet = function () {
    if (this.name || this.greeted || (!this.on && store('session', 'hffb-name-later'))) return false;
    this.greeted = true;
    this.askName();
    return true;
  };

  Feedback.prototype.askName = function () {
    var self = this;
    if (this.nameBox) return;
    this.showCursorHint(null);
    var changing = !!this.name;
    // 피드백 모드에서는 담당자 이름이 필수다. '나중에' 대신 '피드백 모드 끄기'만 두어, 이름을 넣어야 피드백을 남길 수 있다
    var required = !changing && this.on;
    var wrap = el('div', 'namebg');
    wrap.innerHTML =
      '<form class="namecard" role="dialog" aria-modal="true" aria-label="담당자 이름">' +
      '<div class="t">담당자님 이름을 입력해주세요</div>' +
      '<p>남기시는 피드백과 댓글에 이 이름으로 표시돼요.</p>' +
      '<input name="who" maxlength="40" autocomplete="name" placeholder="이름" value="' + esc(this.name) + '">' +
      '<div class="acts"><button type="button" class="btn later">' + (changing ? '취소' : required ? '피드백 모드 끄기' : '나중에') + '</button><button type="submit" class="btn pri">확인</button></div>' +
      '</form>';
    this.root.appendChild(wrap);
    this.nameBox = wrap;
    this.nameRequired = required;
    var input = wrap.querySelector('input');
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 30);
    wrap.querySelector('.later').addEventListener('click', function () { self.dismissName(); });
    wrap.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim().slice(0, 40);
      if (!value) {
        input.focus();
        self.toast('담당자님 이름을 입력해주세요');
        return;
      }
      self.setName(value);
      self.closeName(false);
      self.toast(value + '님 이름으로 남겨요');
    });
  };

  // 이름 창의 왼쪽 버튼과 Esc. 이름이 필수인 창이면 피드백 모드를 끄고(창도 같이 닫힌다), 아니면 '나중에'로 닫는다
  Feedback.prototype.dismissName = function () {
    if (this.nameRequired) this.setMode(false);
    else this.closeName(true);
  };

  Feedback.prototype.closeName = function (skipped) {
    if (!this.nameBox) return;
    if (this.nameBox.parentNode) this.nameBox.parentNode.removeChild(this.nameBox);
    this.nameBox = null;
    this.nameRequired = false;
    if (skipped && !this.name) store('session', 'hffb-name-later', '1');
    this.showNudge();
  };

  Feedback.prototype.setName = function (name) {
    this.name = name;
    saveName(name);
    store('session', 'hffb-name-later', null);
    if (this.composing) this.renderWho(this.composing.card.querySelector('.me'));
    if (this.card) this.renderWho(this.card.querySelector('.me'));
  };

  Feedback.prototype.renderWho = function (box) {
    var self = this;
    if (!box) return;
    if (!this.name) {
      box.innerHTML = '<input name="author" maxlength="40" placeholder="담당자님 이름을 입력해주세요" autocomplete="name">';
      return;
    }
    box.innerHTML = '<span><b>' + esc(this.name) + '</b>님 이름으로 남겨요</span><button type="button" class="chg">바꾸기</button>';
    box.querySelector('.chg').addEventListener('click', function () { self.askName(); });
  };

  Feedback.prototype.takeName = function (form) {
    var input = form.querySelector('.me input');
    if (!input) return this.name;
    var value = input.value.trim().slice(0, 40);
    if (!value) {
      input.focus();
      this.toast('담당자님 이름을 입력해주세요');
      return null;
    }
    this.setName(value);
    return value;
  };

  Feedback.prototype.disable = function (status) {
    this.on = false;
    document.documentElement.classList.remove('hffb-on');
    if (this.host.parentNode) this.host.parentNode.removeChild(this.host);
    var global = document.getElementById('hffb-global');
    if (global && global.parentNode) global.parentNode.removeChild(global);
    if (window.console && console.warn) {
      console.warn('[hf-feedback] ' + (status === 403
        ? '이 주소(' + location.origin + ')는 피드백 사이트에 등록되지 않았어요.'
        : '피드백 사이트 키를 찾을 수 없어요.') + ' 대시보드 > 고객 피드백에서 확인해 주세요.');
    }
  };

  Feedback.prototype.request = function (method, path, body, extra) {
    return fetch(this.api + '/' + encodeURIComponent(this.key) + path, {
      method: method,
      headers: this.headers(extra, method !== 'GET'),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) return Promise.reject(j);
        return j.data;
      });
    });
  };

  Feedback.prototype.saveOwn = function () {
    store('local', 'hffb-own:' + this.key, Object.keys(this.own).length ? JSON.stringify(this.own) : null);
  };

  Feedback.prototype.pruneOwn = function () {
    var self = this;
    var changed = false;
    Object.keys(this.own).forEach(function (id) {
      var item = self.byId(id);
      if (!item || item.status !== 'open') { delete self.own[id]; changed = true; }
    });
    if (changed) this.saveOwn();
  };

  Feedback.prototype.showNudge = function () {
    var self = this;
    if (this.on || this.nudge || this.barHidden) return;
    var done = this.team ? 0 : this.items.filter(function (i) { return i.status === 'done'; }).length;
    var n;
    if (done && store('session', 'hffb-done-nudged') !== String(done)) {
      store('session', 'hffb-done-nudged', String(done));
      n = el('div', 'nudge', '고친 피드백 <b>' + done + '개</b>를 확인해 주세요. 누르면 바로 볼 수 있어요.');
      n.addEventListener('click', function () {
        self.hideNudge();
        self.tab = 'done';
        self.tabChosen = true;
        if (!self.panel) self.openPanel();
      });
    } else if (!store('local', 'hffb-nudged')) {
      n = el('div', 'nudge', '이 화면에 바로 <b>피드백</b>을 남길 수 있어요. 오른쪽 위 단추를 켜 보세요.');
      n.addEventListener('click', function () { self.hideNudge(); });
    } else {
      return;
    }
    this.root.appendChild(n);
    this.nudge = n;
    setTimeout(function () { self.hideNudge(); }, 7000);
  };

  Feedback.prototype.hideNudge = function () {
    if (!this.nudge) return;
    store('local', 'hffb-nudged', '1');
    if (this.nudge.parentNode) this.nudge.parentNode.removeChild(this.nudge);
    this.nudge = null;
  };

  Feedback.prototype.renderCount = function () {
    var open = 0;
    var done = 0;
    this.items.forEach(function (i) { if (i.status === 'open') open++; else if (i.status === 'done') done++; });
    if (this.team) done = 0;
    var n = this.ui.lsN;
    n.hidden = !(open || done);
    n.classList.toggle('done', done > 0);
    n.textContent = done > 0 ? '완료 ' + done : String(open);
    this.ui.dockDot.hidden = !(done > 0);
  };

  Feedback.prototype.here = function (item) {
    return normPath(item.page_path) === normPath(location.pathname);
  };

  Feedback.prototype.renderPins = function () {
    var self = this;
    var wrap = this.ui.pins;
    var keep = {};
    if (!this.on && !this.spotEl) {
      wrap.innerHTML = '';
      this.pinEls = {};
      return;
    }
    this.pinEls = this.pinEls || {};
    this.items.forEach(function (item) {
      if (!self.here(item)) return;
      if (item.status === 'confirmed' && self.openCard !== item.id) return;
      keep[item.id] = true;
      var p = self.pinEls[item.id];
      if (!p) {
        p = el('button', 'pin');
        p.type = 'button';
        p.addEventListener('click', function (e) {
          e.stopPropagation();
          self.showCard(item.id);
        });
        wrap.appendChild(p);
        self.pinEls[item.id] = p;
      }
      p.className = 'pin ' + item.status + (self.openCard === item.id ? ' act' : '');
      p.setAttribute('aria-label', '피드백 ' + item.number + '번 · ' + STATUS_KO[item.status]);
      p.innerHTML = String(item.number) + (item.status !== 'open' ? '<span class="ck">' + ICON_CHECK + '</span>' : '');
    });
    Object.keys(this.pinEls).forEach(function (id) {
      if (!keep[id]) {
        wrap.removeChild(self.pinEls[id]);
        delete self.pinEls[id];
      }
    });
    this.place();
  };

  Feedback.prototype.pointOf = function (item) {
    var a = item._el && item._el.isConnected && !item._edited && inRow(item._el, item) ? item._el : null;
    if (!a) {
      a = findAnchor(item);
      item._el = a;
    }
    if (a) {
      if (folded(a)) return null;
      var r = a.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return null;
      return { x: r.left + (item.rel_x != null ? item.rel_x : 0.5) * r.width, y: r.top + (item.rel_y != null ? item.rel_y : 0.5) * r.height, el: a, rect: r };
    }
    if (!item.selector && !item.anchor_text && item.doc_x != null && item.doc_y != null) return { x: item.doc_x - window.scrollX, y: item.doc_y - window.scrollY, el: null };
    return null;
  };

  Feedback.prototype.lost = function (item) {
    return this.here(item) && !this.pointOf(item);
  };

  Feedback.prototype.unfold = function (item) {
    var key = String(item.anchor_text || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (!key) return false;
    var opened = false;
    Array.prototype.forEach.call(document.querySelectorAll('details:not([open])'), function (d) {
      if ((d.textContent || '').replace(/\s+/g, ' ').indexOf(key) !== -1) {
        d.open = true;
        opened = true;
      }
    });
    return opened;
  };

  Feedback.prototype.reach = function (item) {
    var self = this;
    var tabs = (item.route && item.route.tabs) || [];
    var i = 0;
    var found = function () { return !!self.pointOf(item); };
    return new Promise(function (resolve) {
      var next = function () {
        if (found()) { resolve(true); return; }
        if (self.unfold(item)) {
          waitFor(found, 800).then(function (ok) { if (ok) resolve(true); else step(); });
          return;
        }
        step();
      };
      var step = function () {
        while (i < tabs.length) {
          var pick = tabs[i++];
          if (tabButton(pick)) {
            press(pick, 0);
            return;
          }
        }
        resolve(found());
      };
      var press = function (pick, tries) {
        var btn = tabButton(pick);
        if (!btn) {
          waitFor(found, 1500).then(function (ok) { if (ok) resolve(true); else next(); });
          return;
        }
        btn.click();
        waitFor(function () { return found() || !tabButton(pick); }, 1200).then(function () {
          if (found()) resolve(true);
          else if (tabButton(pick) && tries < 5) press(pick, tries + 1);
          else waitFor(found, 1500).then(function (ok) { if (ok) resolve(true); else next(); });
        });
      };
      next();
    });
  };

  Feedback.prototype.occluded = function (pt) {
    if (!pt.el || !document.elementsFromPoint) return false;
    if (pt.x < 0 || pt.y < 0 || pt.x > window.innerWidth || pt.y > window.innerHeight) return true;
    var stack = document.elementsFromPoint(pt.x, pt.y);
    for (var i = 0; i < stack.length; i++) {
      if (stack[i] === this.host) continue;
      return !(stack[i] === pt.el || pt.el.contains(stack[i]) || stack[i].contains(pt.el));
    }
    return false;
  };

  Feedback.prototype.place = function () {
    var self = this;
    var pins = this.pinEls || {};
    this.items.forEach(function (item) {
      var p = pins[item.id];
      if (!p) return;
      var pt = self.pointOf(item);
      if (!pt) { p.classList.add('hide'); return; }
      p.style.left = Math.round(pt.x) + 'px';
      p.style.top = Math.round(pt.y) + 'px';
      p.classList.toggle('hide', self.occluded(pt));
    });
    if (this.composing) {
      var c = this.composing;
      if (c.el && c.draft) {
        var r = c.el.getBoundingClientRect();
        c.draft.style.left = Math.round(r.left + c.rx * r.width) + 'px';
        c.draft.style.top = Math.round(r.top + c.ry * r.height) + 'px';
      }
    }
    if (this.openCard != null) this.positionCard();
    if (this.spotEl) this.drawSpot();
  };

  Feedback.prototype.schedule = function () {
    var self = this;
    if (this.raf) return;
    this.raf = requestAnimationFrame(function () {
      self.raf = 0;
      if (self.on && self.hoverEl && !self.composing && !self.press) self.showHover(self.hoverEl);
      if (self.on || self.spotEl) self.place();
    });
  };

  Feedback.prototype.anchorCard = function (card, x, y) {
    if (isMobileWidth()) {
      card.classList.add('sheet');
      this.fitSheet(card);
      return;
    }
    card.classList.remove('sheet');
    var w = card.offsetWidth;
    var h = card.offsetHeight;
    var left = x + 14;
    var top = y + 10;
    if (left + w > viewW() - 12) left = x - w - 14;
    if (top + h > window.innerHeight - 12) top = y - h - 10;
    left = clamp(left, 12, viewW() - w - 12);
    top = clamp(top, 12, Math.max(12, window.innerHeight - h - 12));
    var b = this.ui.bar.getBoundingClientRect();
    if (left < b.right + 8 && left + w > b.left - 8 && top < b.bottom + 8 && top + h > b.top - 8) {
      if (b.bottom + 10 + h <= window.innerHeight - 12) top = b.bottom + 10;
      else left = Math.max(12, b.left - w - 10);
    }
    card.style.left = left + 'px';
    card.style.top = top + 'px';
  };

  Feedback.prototype.fitSheet = function (card) {
    var vv = window.visualViewport;
    var gap = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    card.style.bottom = gap + 'px';
  };

  Feedback.prototype.compose = function (target, x, y) {
    var self = this;
    this.showCursorHint(null);
    this.closeComposer();
    this.closeCard();
    this.showHover(target);
    var r = target.getBoundingClientRect();
    var rx = r.width ? clamp((x - r.left) / r.width, 0, 1) : 0.5;
    var ry = r.height ? clamp((y - r.top) / r.height, 0, 1) : 0.5;
    var draft = el('div', 'pin draft', '+');
    draft.style.left = Math.round(x) + 'px';
    draft.style.top = Math.round(y) + 'px';
    this.ui.pins.appendChild(draft);

    var chips = envChips(this.env).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('');
    var card = el('form', 'composer');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', '피드백 남기기');
    card.innerHTML =
      '<div class="hd"><div class="t">새 피드백<small>' + esc(describe(target)) + '</small></div><button type="button" class="x" aria-label="닫기">' + ICON_X + '</button></div>' +
      '<textarea name="body" maxlength="2000" placeholder="무엇이 달라지면 좋을지 적어 주세요" required></textarea>' +
      '<div class="att"></div>' +
      '<div class="me"></div>' +
      '<div class="env">' + chips + '</div>' +
      '<p class="envnote">보고 계신 기기·브라우저·화면 크기가 함께 저장돼요.</p>' +
      '<div class="acts"><button type="button" class="btn cancel">취소</button><button type="submit" class="btn pri">남기기</button></div>';
    this.root.appendChild(card);
    this.renderWho(card.querySelector('.me'));
    this.anchorCard(card, x, y);
    var ta = card.querySelector('textarea');
    setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); } }, 30);
    var box = this.attachBox(card.querySelector('.att'));
    this.pasteInto(ta, box);
    this.dropBox = box;

    var onVV = function () { if (card.classList.contains('sheet')) self.fitSheet(card); };
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    this.composing = { card: card, draft: draft, el: target, rx: rx, ry: ry, x: x, y: y, onVV: onVV, box: box };

    card.querySelector('.x').addEventListener('click', function () { self.closeComposer(); });
    card.querySelector('.cancel').addEventListener('click', function () { self.closeComposer(); });
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit(); }
    });
    card.addEventListener('submit', function (e) { e.preventDefault(); submit(); });

    function submit() {
      var body = ta.value.trim();
      if (!body) { ta.focus(); return; }
      if (box.busy()) { self.toast('파일을 올리는 중이에요. 다 올라가면 다시 눌러 주세요'); return; }
      if (box.failed()) { self.toast('올리지 못한 파일이 있어요. 빼거나 다시 올려 주세요'); return; }
      var author = self.takeName(card);
      if (!author) return;
      var btn = card.querySelector('.btn.pri');
      btn.disabled = true;
      btn.textContent = '남기는 중…';
      var rect = target.getBoundingClientRect();
      var tabs = openTabs();
      var where = whereOf(target, tabs);
      var route = tabs.length || where ? { tabs: tabs, where: where || null } : null;
      var payload = {
        body: body,
        author_name: author,
        page_url: location.href.split('#')[0],
        page_path: location.pathname,
        selector: selectorFor(target),
        anchor_tag: target.tagName.toLowerCase(),
        anchor_text: textOf(target).slice(0, 200) || null,
        anchor_label: describe(target).slice(0, 80),
        anchor_context: repeated(target) ? contextOf(target) || null : null,
        route: route,
        rel_x: Math.round(rx * 10000) / 10000,
        rel_y: Math.round(ry * 10000) / 10000,
        doc_x: Math.round(rect.left + rx * rect.width + window.scrollX),
        doc_y: Math.round(rect.top + ry * rect.height + window.scrollY),
        env: self.env,
        files: box.tokens()
      };
      self.request('POST', '', payload).then(function (item) {
        self.hasPosted = true;
        if (self.cursorHintEnabled) store('local', 'hffb-posted:' + self.key, '1');
        self.showCursorHint(null);
        if (item.owner_token) {
          self.own[item.id] = item.owner_token;
          self.saveOwn();
          delete item.owner_token;
        }
        self.items.push(item);
        self.closeComposer();
        self.showHover(null);
        self.renderCount();
        self.renderPins();
        if (self.panel) self.renderPanel();
        self.toast('피드백 #' + item.number + '을 남겼어요');
      }).catch(function (j) {
        btn.disabled = false;
        btn.textContent = '남기기';
        self.toast(koreanMessage(j) || '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요');
      });
    }
  };

  Feedback.prototype.closeComposer = function () {
    var c = this.composing;
    if (!c) return;
    if (c.card.parentNode) c.card.parentNode.removeChild(c.card);
    if (c.draft.parentNode) c.draft.parentNode.removeChild(c.draft);
    if (window.visualViewport) window.visualViewport.removeEventListener('resize', c.onVV);
    c.box.destroy();
    if (this.dropBox === c.box) this.dropBox = null;
    this.hideDrop();
    this.composing = null;
  };

  Feedback.prototype.byId = function (id) {
    for (var i = 0; i < this.items.length; i++) if (String(this.items[i].id) === String(id)) return this.items[i];
    return null;
  };

  Feedback.prototype.showCard = function (id) {
    var self = this;
    var item = this.byId(id);
    if (!item) return;
    this.showCursorHint(null);
    this.closeComposer();
    this.closeCard();
    this.openCard = item.id;
    var chips = envChips(item.env).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('');
    var mine = item.status === 'open' && !!this.own[item.id];
    var st = item.status;
    var acts = [];
    var guide = '';
    var placeholder = '';
    if (this.team) {
      if (st === 'open') {
        guide = item.reopened
          ? '<p class="box re">고객이 재수정을 요청했어요. 마지막 댓글을 보고 고친 뒤 화면에서 확인하고 완료를 눌러 주세요.</p>'
          : '<p class="wait">고친 뒤 이 화면에서 확인하고 완료를 누르세요. 고객에게 할 말은 댓글로 남기면 고객 화면에 보여요.</p>';
        placeholder = '고객에게 남길 말을 적어 주세요. 예: 제목 글씨를 키웠어요';
        acts.push('<button type="button" class="btn send">댓글만 남기기</button>', '<button type="button" class="btn okb send" data-act="confirm">완료</button>');
      } else {
        guide = st === 'done'
          ? '<p class="box">고객이 확인하는 중이에요. 여기서 확인했으면 완료를 눌러도 돼요.</p>'
          : '<p class="box gray">최종 검수 완료된 피드백이에요.</p>';
        placeholder = '고객에게 남길 말을 적어 주세요';
        acts.push('<button type="button" class="btn send" data-act="reopen">다시 열기</button>', '<button type="button" class="btn send">댓글 남기기</button>');
        if (st === 'done') acts.push('<button type="button" class="btn okb send" data-act="confirm">완료</button>');
      }
    } else if (st === 'open') {
      guide = '<p class="wait">' + (item.reopened ? '재수정을 요청했어요. 고쳐진 걸 화면에서 확인했으면 완료를 눌러 주세요.' : '고쳐진 걸 화면에서 확인했으면 완료를 눌러 주세요. 더 알려 줄 내용은 댓글로 남겨 주세요.') + '</p>';
      placeholder = '더 알려 줄 내용이 있으면 적어 주세요 (사진·영상 첨부 가능)';
      acts.push('<button type="button" class="btn send">댓글 남기기</button>', '<button type="button" class="btn okb send" data-act="confirm">완료</button>');
    } else if (st === 'done') {
      guide = '<p class="box">수정했어요. 화면을 확인하고 아래에서 골라 주세요.</p>';
      placeholder = '아직 안 된 점이 있으면 적어 주세요 (사진·영상 첨부 가능)';
      acts.push('<button type="button" class="btn send" data-act="reopen" data-need="1">재수정 요청</button>', '<button type="button" class="btn okb send" data-act="confirm">최종 검수 완료</button>');
    } else {
      guide = '<p class="box gray">최종 검수 완료된 피드백이에요. 다시 고칠 곳이 생기면 적고 재수정 요청을 눌러 주세요.</p>';
      placeholder = '다시 고칠 곳을 적어 주세요';
      acts.push('<button type="button" class="btn send" data-act="reopen" data-need="1">재수정 요청</button>');
    }
    var del = this.team || mine ? '<button type="button" class="del">지우기</button>' : '';
    var card = el('div', 'card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', '피드백 ' + item.number + '번');
    card.innerHTML =
      '<div class="hd"><div class="t">#' + item.number + ' <span class="st ' + st + '">' + STATUS_KO[st] + '</span></div><button type="button" class="x" aria-label="닫기">' + ICON_X + '</button></div>' +
      '<p class="body">' + esc(item.body) + '</p>' +
      filesHtml(item.files) +
      '<div class="meta">' + esc([item.author_name, when(item.created_at), item.anchor_label].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="env">' + chips + '</div>' +
      this.threadHtml(item) +
      guide +
      '<form class="reply-ta"><textarea maxlength="2000" placeholder="' + esc(placeholder) + '"></textarea><div class="att"></div><div class="me"></div>' +
      '<div class="acts">' + del + acts.join('') + '</div></form>';
    this.root.appendChild(card);
    this.card = card;
    this.renderWho(card.querySelector('.me'));
    this.positionCard();
    this.renderPins();
    var form = card.querySelector('.reply-ta');
    var ta = form.querySelector('textarea');
    var box = this.attachBox(form.querySelector('.att'));
    this.cardBox = box;
    this.dropBox = box;
    this.pasteInto(ta, box);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    ta.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || e.key !== 'Enter') return;
      e.preventDefault();
      var pri = form.querySelector('.btn.pri') || form.querySelector('.send:not([data-act])');
      if (pri) pri.click();
    });
    Array.prototype.forEach.call(form.querySelectorAll('.send'), function (b) {
      b.addEventListener('click', function () {
        self.send(item, b.getAttribute('data-act'), !!b.getAttribute('data-need'), ta, box, form);
      });
    });
    card.querySelector('.x').addEventListener('click', function () { self.closeCard(); });
    var delBtn = card.querySelector('.del');
    if (delBtn) delBtn.addEventListener('click', function () { self.askDelete(item); });
  };

  Feedback.prototype.threadHtml = function (item) {
    if (!item.comments) return this.replyHtml(item);
    if (!item.comments.length) return '';
    return '<div class="thread">' + item.comments.map(function (c) {
      var team = c.author === 'team';
      var label = c.action === 'done' ? '수정 완료' : c.action === 'confirm' ? '최종 검수 완료' : c.action === 'reopen' ? (team ? '다시 열기' : '재수정 요청') : '';
      // 우리 댓글은 남긴 담당자 이름으로 보인다. 대시보드에서 남긴 댓글은 직원 이름(user_name), 팀 링크로 남긴 댓글은 입력한 이름이고, 이름 없이 남은 예전 댓글만 '제작팀'이다
      var who = team ? (c.user_name || c.author_name || TEAM_LABEL) : (c.author_name || '고객');
      return '<div class="msg' + (team ? ' tm' : '') + '"><div class="who"><b>' + esc(who) + '</b><span>' + esc(when(c.created_at)) + '</span>' +
        (label ? '<span class="ab ' + c.action + '">' + label + '</span>' : '') + '</div>' +
        (c.body ? '<p class="body">' + esc(c.body) + '</p>' : '') + filesHtml(c.files) + '</div>';
    }).join('') + '</div>';
  };

  Feedback.prototype.replyHtml = function (item) {
    if (!item.reply) return '';
    var title = item.status === 'open' ? TEAM_LABEL + ' 답변' : TEAM_LABEL + ' 완료 코멘트' + (item.done_at ? ' · ' + when(item.done_at) : '');
    return '<div class="reply"><b>' + esc(title) + '</b>' + esc(item.reply) + '</div>';
  };

  Feedback.prototype.send = function (item, action, needText, ta, box, form) {
    var self = this;
    var comment = ta.value.trim();
    if (box.busy()) { this.toast('파일을 올리는 중이에요. 다 올라가면 다시 눌러 주세요'); return; }
    if (box.failed()) { this.toast('올리지 못한 파일이 있어요. 빼거나 다시 올려 주세요'); return; }
    var files = box.tokens();
    if (action === 'done' && !comment) {
      ta.focus();
      this.toast('무엇을 고쳤는지 한 줄 적어 주세요');
      return;
    }
    if ((needText || !action) && !comment && !files.length) {
      ta.focus();
      this.toast(action === 'reopen' ? '무엇을 다시 고쳐야 하는지 적어 주세요' : '댓글이나 파일을 남겨 주세요');
      return;
    }
    var author = this.takeName(form);
    if (!author) return;
    var buttons = form.querySelectorAll('.send');
    Array.prototype.forEach.call(buttons, function (b) { b.disabled = true; });
    var payload = { comment: comment || null, action: action || null, files: files, author_name: author };
    this.request('POST', '/' + item.id + '/comments', payload).then(function (fresh) {
      box.destroy();
      self.replace(fresh);
      self.showCard(fresh.id);
      self.toast(action === 'done' ? '완료로 표시했어요. 고객 화면에 초록색으로 보여요'
        : action === 'confirm' ? '완료했어요. 최종 검수 완료로 옮겼어요'
        : action === 'reopen' ? (self.team ? '다시 남은 것으로 돌렸어요' : '재수정을 요청했어요')
        : '댓글을 남겼어요');
    }).catch(function (j) {
      Array.prototype.forEach.call(buttons, function (b) { b.disabled = false; });
      self.toast(koreanMessage(j) || '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요');
    });
  };

  Feedback.prototype.askDelete = function (item) {
    var self = this;
    var card = this.card;
    if (!card) return;
    var acts = card.querySelector('.acts');
    var box = el('div', 'askbox');
    box.innerHTML =
      '<p class="ask">#' + item.number + ' 피드백을 지울까요? 지우면 목록에서도 사라져요.</p>' +
      '<div class="acts"><button type="button" class="btn cancel">취소</button><button type="button" class="btn danger yes">지우기</button></div>';
    if (acts) acts.parentNode.replaceChild(box, acts); else card.appendChild(box);
    this.positionCard();
    box.querySelector('.cancel').addEventListener('click', function () { self.showCard(item.id); });
    var yes = box.querySelector('.yes');
    yes.addEventListener('click', function () {
      yes.disabled = true;
      var owner = !self.team && self.own[item.id] ? { 'X-HFFB-Owner': self.own[item.id] } : null;
      self.request('DELETE', '/' + item.id, null, owner).then(function () {
        self.items = self.items.filter(function (i) { return i.id !== item.id; });
        if (self.own[item.id]) { delete self.own[item.id]; self.saveOwn(); }
        self.closeCard();
        self.renderCount();
        self.renderPins();
        if (self.panel) self.renderPanel();
        self.toast('피드백 #' + item.number + '을 지웠어요');
      }).catch(function () {
        yes.disabled = false;
        self.toast('지우지 못했어요. 잠시 뒤 다시 눌러 주세요');
      });
    });
  };

  Feedback.prototype.replace = function (fresh) {
    for (var i = 0; i < this.items.length; i++) if (this.items[i].id === fresh.id) this.items[i] = fresh;
    if (fresh.status !== 'open' && this.own[fresh.id]) {
      delete this.own[fresh.id];
      this.saveOwn();
    }
    this.renderCount();
    if (this.panel) this.renderPanel();
  };

  Feedback.prototype.positionCard = function () {
    if (!this.card) return;
    var item = this.byId(this.openCard);
    var pt = item && this.pointOf(item);
    if (!pt) {
      this.anchorCard(this.card, viewW() / 2 - 160, window.innerHeight / 2 - 80);
      return;
    }
    this.anchorCard(this.card, pt.x + 22, pt.y - 30);
  };

  Feedback.prototype.closeCard = function () {
    if (this.card && this.card.parentNode) this.card.parentNode.removeChild(this.card);
    this.card = null;
    if (this.cardBox) {
      this.cardBox.destroy();
      if (this.dropBox === this.cardBox) this.dropBox = null;
      this.cardBox = null;
      this.hideDrop();
    }
    if (this.openCard != null) {
      this.openCard = null;
      this.renderPins();
    }
  };

  Feedback.prototype.openPanel = function () {
    var self = this;
    this.showCursorHint(null);
    if (this.panel) { this.closePanel(); return; }
    this.hideNudge();
    var panel = el('div', 'panel' + (isMobileWidth() ? ' sheet' : ''));
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '피드백 목록');
    this.root.appendChild(panel);
    this.panel = panel;
    if (!this.tabChosen) this.tab = this.defaultTab();
    this.renderPanel();
    this.load();
  };

  Feedback.prototype.defaultTab = function () {
    if (this.team) return 'open';
    return this.items.some(function (i) { return i.status === 'done'; }) ? 'done' : 'open';
  };

  Feedback.prototype.closePanel = function () {
    if (this.panel && this.panel.parentNode) this.panel.parentNode.removeChild(this.panel);
    this.panel = null;
  };

  Feedback.prototype.renderPanel = function () {
    var self = this;
    var panel = this.panel;
    if (!panel) return;
    if (!this.tabChosen) this.tab = this.defaultTab();
    var counts = { open: 0, done: 0, confirmed: 0, all: this.items.length };
    this.items.forEach(function (i) { counts[i.status] = (counts[i.status] || 0) + 1; });
    var tabs = [['open', '남은 것'], ['done', self.team ? '고객 확인 대기' : '확인해 주세요'], ['confirmed', '최종 검수 완료'], ['all', '전체']];
    var list = this.items.filter(function (i) { return self.tab === 'all' || i.status === self.tab; })
      .slice().sort(function (a, b) { return b.number - a.number; });
    var here = normPath(location.pathname);
    panel.innerHTML =
      '<div class="ph"><div class="t">피드백 ' + counts.all + (self.team ? '<span class="team">우리 팀</span>' : '') + '</div><button type="button" class="x" aria-label="닫기">' + ICON_X + '</button></div>' +
      '<div class="tabs">' + tabs.map(function (t) {
        return '<button type="button" class="tab' + (t[0] === 'done' ? ' done-tab' : '') + (self.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '<em>' + (counts[t[0]] || 0) + '</em></button>';
      }).join('') + '</div>' +
      '<div class="list">' + (list.length ? list.map(function (i) {
        var other = normPath(i.page_path) !== here;
        var comments = i.comments || [];
        var fileCount = (i.files || []).length + comments.reduce(function (n, c) { return n + (c.files || []).length; }, 0);
        var meta = [i.author_name, when(i.created_at), comments.length ? '댓글 ' + comments.length : '', fileCount ? '파일 ' + fileCount : '', envChips(i.env).slice(0, 2).join(' · '), other ? '다른 화면' : ''].filter(Boolean).join(' · ');
        var away = !other && self.lost(i) && i.route && (i.route.tabs || []).filter(function (t) { return !!tabButton(t); })[0];
        return '<button type="button" class="item" data-id="' + i.id + '"><span class="no ' + i.status + '">' + i.number + '</span>' +
          '<span class="tx"><span class="bd">' + (i.reopened ? '<span class="rb">재수정 요청</span>' : '') + (away ? '<span class="rb gone">' + esc(away) + ' 탭</span>' : '') + esc(i.body) + '</span><span class="mt">' + esc(meta) + '</span></span>' +
          '<span class="go">' + (i.status === 'done' && !self.team ? '확인하기' : '보기') + '</span></button>';
      }).join('') : '<div class="empty">' + (self.tab === 'done' ? '아직 수정 완료된 피드백이 없어요.' : self.tab === 'open' ? '남은 피드백이 없어요.' : '피드백이 없어요.') + '</div>') + '</div>' +
      '<div class="pf">' + (self.team ? '우리 팀 링크로 연 기기예요. 피드백을 눌러 댓글·완료·다시 열기·지우기를 할 수 있어요.' : self.tab === 'done' ? '눌러서 그 자리를 확인하고 최종 검수 완료나 재수정 요청을 골라 주세요.' : self.tab === 'confirmed' ? '최종 검수 완료된 피드백은 화면에서 숨겨 둬요. 누르면 그 자리에 다시 보여요.' : '누르면 그 자리로 이동해요. 고쳐진 걸 확인했으면 완료를 눌러 주세요.') + '</div>';
    panel.querySelector('.x').addEventListener('click', function () { self.closePanel(); });
    Array.prototype.forEach.call(panel.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { self.tab = b.getAttribute('data-tab'); self.tabChosen = true; self.renderPanel(); });
    });
    Array.prototype.forEach.call(panel.querySelectorAll('.item'), function (b) {
      b.addEventListener('click', function () { self.focus(self.byId(b.getAttribute('data-id'))); });
    });
  };

  Feedback.prototype.focusFromHash = function () {
    var m = location.hash.match(/hffb=(\d+)/);
    if (!m || !this.items.length) return;
    var item = this.byId(m[1]);
    if (!item) return;
    history.replaceState(null, '', location.href.replace(/#?hffb=\d+/, '').replace(/#$/, ''));
    this.focus(item);
  };

  Feedback.prototype.focus = function (item) {
    var self = this;
    if (!item) return;
    if (!this.here(item)) {
      location.href = item.page_url.split('#')[0] + '#hffb=' + item.id;
      return;
    }
    this.closePanel();
    if (!this.on) this.setMode(true);
    if (!this.pointOf(item)) {
      this.reach(item).then(function (ok) {
        var saved = item.page_url.split('#')[0];
        var query = saved.indexOf('?') === -1 ? '' : saved.slice(saved.indexOf('?'));
        if (!ok && query !== location.search && store('session', 'hffb-went') !== String(item.id)) {
          store('session', 'hffb-went', String(item.id));
          location.href = saved + '#hffb=' + item.id;
          return;
        }
        self.land(item);
      });
      return;
    }
    this.land(item);
  };

  Feedback.prototype.land = function (item) {
    var self = this;
    var pt = this.pointOf(item);
    var target = pt && pt.el;
    var go = function () {
      if (target || pt) self.spot(target || null, item);
      self.showCard(item.id);
    };
    if (target) {
      this.reveal(target).then(go);
    } else if (pt && item.doc_y != null) {
      window.scrollTo({ top: Math.max(0, item.doc_y - window.innerHeight / 2), behavior: 'smooth' });
      setTimeout(go, 700);
    } else {
      go();
    }
  };

  Feedback.prototype.reveal = function (target) {
    var smooth = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var r = target.getBoundingClientRect();
    var top = r.top;
    for (var n = target.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (!/(auto|scroll|overlay)/.test(cs.overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
      var c = n.getBoundingClientRect();
      if (top < c.top || top + r.height > c.bottom) {
        var want = c.top + Math.max(0, (n.clientHeight - r.height) / 2);
        var next = clamp(n.scrollTop + (top - want), 0, n.scrollHeight - n.clientHeight);
        var dy = next - n.scrollTop;
        n.scrollTo({ top: next, behavior: smooth ? 'smooth' : 'auto' });
        top -= dy;
      }
    }
    var vh = window.innerHeight;
    var pinned = false;
    for (var f = target; f && f.nodeType === 1; f = f.parentElement) {
      var pos = getComputedStyle(f).position;
      if (pos === 'fixed' || pos === 'sticky') { pinned = true; break; }
    }
    if (!pinned && (top < 80 || top + r.height > vh - 80)) {
      var desired = r.height < vh - 160 ? (vh - r.height) / 2 : 80;
      window.scrollTo({ top: Math.max(0, window.scrollY + top - desired), behavior: smooth ? 'smooth' : 'auto' });
    }
    return new Promise(function (resolve) {
      var last = null;
      var still = 0;
      var t0 = performance.now();
      (function tick() {
        var rr = target.getBoundingClientRect();
        var k = Math.round(rr.top) + ':' + Math.round(rr.left);
        still = k === last ? still + 1 : 0;
        last = k;
        if (still >= 3 || performance.now() - t0 > 1600) { resolve(); return; }
        requestAnimationFrame(tick);
      })();
    });
  };

  Feedback.prototype.spot = function (target, item) {
    var self = this;
    this.spotEl = target;
    this.spotItem = item;
    this.ui.spot.classList.add('show');
    this.drawSpot();
    clearTimeout(this.spotTimer);
    var off = function () {
      document.removeEventListener('pointerdown', off, true);
      self.spotOff();
    };
    setTimeout(function () { document.addEventListener('pointerdown', off, true); }, 50);
    this.spotTimer = setTimeout(off, 2600);
  };

  Feedback.prototype.spotOff = function () {
    this.ui.spot.classList.remove('show');
    this.spotEl = null;
  };

  Feedback.prototype.drawSpot = function () {
    var w = this.root.getBoundingClientRect().width || window.innerWidth;
    var h = this.root.getBoundingClientRect().height || window.innerHeight;
    var outer = 'M-2 -2H' + (w + 2) + 'V' + (h + 2) + 'H-2Z';
    var hole = '';
    if (this.spotEl && this.spotEl.getBoundingClientRect) {
      var r = this.spotEl.getBoundingClientRect();
      var x = r.left - 8;
      var y = r.top - 8;
      var ww = r.width + 16;
      var hh = r.height + 16;
      var rad = Math.min(12, ww / 2, hh / 2);
      hole = 'M' + (x + rad) + ' ' + y + 'H' + (x + ww - rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (x + ww) + ' ' + (y + rad) +
        'V' + (y + hh - rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (x + ww - rad) + ' ' + (y + hh) +
        'H' + (x + rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + x + ' ' + (y + hh - rad) +
        'V' + (y + rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (x + rad) + ' ' + y + 'Z';
    }
    this.ui.spotSh.setAttribute('d', outer + hole);
    this.ui.spotRg.setAttribute('d', hole);
  };

  Feedback.prototype.toast = function (msg) {
    var t = this.ui.toast;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  var instance = null;
  var waitingForInvite = false;

  function invited(opts) {
    if (!opts.invite) return true;
    var m = (location.search + '&' + location.hash).match(/(?:hffb=(on|off|\d+)|feedback=(on|off))/);
    if (m && (m[1] || m[2]) === 'off') {
      store('local', 'hffb-invited', null);
      return false;
    }
    if (m) {
      store('local', 'hffb-invited', '1');
      return true;
    }
    return store('local', 'hffb-invited') === '1';
  }

  function takeLink(key) {
    var src = location.search + '&' + location.hash;
    if (/(hffb|feedback)=off/.test(src)) store('local', 'hffb-team:' + key, null);
    var m = src.match(/hffbt=([A-Za-z0-9_-]{8,80})/);
    if (!m) return false;
    store('local', 'hffb-team:' + key, m[1]);
    store('local', 'hffb-invited', '1');
    try {
      history.replaceState(history.state, '', location.href.replace(/([?#&])hffbt=[A-Za-z0-9_-]+&?/, '$1').replace(/[?#&]$/, ''));
    } catch (e) {}
    return true;
  }

  function activateInvite() {
    // 1.8.0 — 고객에게 보내는 링크는 주소 뒤 ?feedback=on (대표 2026-11-16 "피드백 링크 들어가려면 ?feedback=on으로"). 예전 #hffb=on 도 그대로 켠다.
    var hash = new URLSearchParams(location.hash.slice(1));
    var query = new URLSearchParams(location.search);
    var names = ['feedback', 'hffb'];
    var isOn = function (params) { return names.some(function (n) { return params.get(n) === 'on'; }); };
    if (!isOn(hash) && !isOn(query)) return;
    store('session', 'hffb-hint', null);
    instance.setMode(true);
    try {
      var url = new URL(location.href);
      names.forEach(function (n) {
        if (hash.get(n) === 'on') hash.delete(n);
        if (query.get(n) === 'on') query.delete(n);
      });
      url.hash = hash.toString();
      url.search = query.toString();
      history.replaceState(history.state, '', url.href);
    } catch (e) {}
  }

  // 1.8.0 — 주소 뒤 ?develop=on 은 우리 내부 검수 화면(qa-review-kit)을 연다. 사이트에 검수용 한 줄이 옛것이거나 없어도 여기서 불러 준다.
  function loadReview() {
    try {
      if (window.top !== window) return;
      if (!/[#?&]develop=/.test(location.hash + '&' + location.search)) return;
      if (document.getElementById('qa-review-js') || (window.qaReview && window.qaReview.version)) return;
      var s = document.createElement('script');
      s.id = 'qa-review-js';
      s.src = 'https://honest-family.github.io/qa-review-kit/qa-review.js';
      document.head.appendChild(s);
    } catch (e) {}
  }
  loadReview();
  window.addEventListener('hashchange', loadReview);

  window.HFFeedback = {
    init: function (opts) {
      if (instance || !opts || !opts.key) return instance;
      window.addEventListener('hashchange', function () {
        if (instance && takeLink(opts.key)) {
          instance.teamKey = store('local', 'hffb-team:' + opts.key);
          instance.load();
        }
        if (instance) activateInvite();
      });
      var start = function () {
        if (instance) return;
        takeLink(opts.key);
        if (!invited(opts)) {
          if (!waitingForInvite) {
            waitingForInvite = true;
            window.addEventListener('hashchange', start);
          }
          return;
        }
        instance = new Feedback(opts);
        activateInvite();
      };
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
      return instance;
    },
    instance: function () { return instance; },
    detectEnv: detectEnv,
    version: '1.11.1'
  };

  if (SCRIPT && SCRIPT.dataset && SCRIPT.dataset.key) {
    window.HFFeedback.init({
      key: SCRIPT.dataset.key,
      api: SCRIPT.dataset.api,
      top: SCRIPT.dataset.top,
      hide: SCRIPT.dataset.hide,
      cursorHint: SCRIPT.hasAttribute('data-cursor-hint') && !/^(false|0|off)$/i.test(SCRIPT.dataset.cursorHint),
      invite: /^only$/i.test(String(SCRIPT.dataset.invite || '').trim())
    });
  }
})();
