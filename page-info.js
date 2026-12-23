/* ==========================================================================
   Page information button (shared by every page)

   Looks for a .txt file with the same name as the current page, next to it
   (Goals.html -> Goals.txt). If the file exists, an info button appears in the
   page's top bar; clicking it shows the file's text in a dialog. If the file
   doesn't exist, nothing is shown.

   - Served over http(s): the text is read with fetch and shown in the page font.
   - Opened from disk (file://): browsers block reading local files, so an
     <object> probe checks the file exists (load = found, error = missing) and
     the text is displayed in an iframe instead.

   Usage: <script src="page-info.js"></script> just before </body>.
   All classes are prefixed "pi-" so they don't clash with page styles.
   ========================================================================== */
(function(){
  var page = decodeURIComponent(location.pathname.split('/').pop());
  if(!page) return;
  var file = page.replace(/\.html?$/i, '') + '.txt';

  /* ---------- styles ---------- */
  var css =
    '.pi-btn{ width:38px; height:38px; flex-shrink:0; border-radius:9px; background:#fff; border:1px solid #e0e0e0; color:#1a73e8; cursor:pointer;' +
      ' display:inline-flex; align-items:center; justify-content:center; padding:0; transition:background .15s,border-color .15s; }' +
    '.pi-btn[hidden]{ display:none; }' +
    '.pi-btn:hover{ background:#e8f0fe; border-color:#bcd6f7; }' +
    '.pi-btn svg{ width:20px; height:20px; stroke:currentColor; }' +
    '.pi-btn.pi-push{ margin-left:auto; }' +
    '.pi-back{ position:fixed; inset:0; background:rgba(16,24,40,.45); z-index:950; display:none; align-items:center; justify-content:center; padding:16px; }' +
    '.pi-back.pi-open{ display:flex; }' +
    '.pi-dialog{ background:#fff; border-radius:12px; width:100%; max-width:560px; max-height:calc(100vh - 32px); display:flex; flex-direction:column;' +
      ' box-shadow:0 20px 50px rgba(0,0,0,.25); overflow:hidden; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }' +
    '.pi-head{ display:flex; align-items:flex-start; gap:12px; padding:16px 20px; border-bottom:1px solid #ececec; background:#fafafa; }' +
    '.pi-head h2{ font-size:15px; font-weight:600; color:#1a1a1a; margin:0; }' +
    '.pi-sub{ font-size:12px; color:#888; margin-top:3px; }' +
    '.pi-close{ margin-left:auto; width:30px; height:30px; border-radius:7px; border:none; background:transparent; color:#888; cursor:pointer;' +
      ' display:inline-flex; align-items:center; justify-content:center; padding:0; }' +
    '.pi-close:hover{ background:#eee; color:#333; }' +
    '.pi-close svg{ width:16px; height:16px; stroke:currentColor; }' +
    '.pi-body{ overflow-y:auto; padding:6px 20px 14px; }' +
    '.pi-text{ white-space:pre-wrap; font-size:13.5px; line-height:1.65; color:#333; padding:12px 0 6px; }' +
    '.pi-text iframe{ width:100%; height:60vh; border:0; display:block; }';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- button (hidden until the file is found) ---------- */
  var btn = document.createElement('button');
  btn.className = 'pi-btn';
  btn.type = 'button';
  btn.title = 'Page information';
  btn.setAttribute('aria-label', 'Page information');
  btn.hidden = true;
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';

  /* put it at the right of the top bar — inside its right-hand group if it has one */
  var bar = document.querySelector('.topbar');
  var right = bar && bar.querySelector('.topbar-right');
  if(right){ right.appendChild(btn); }
  else if(bar){ btn.classList.add('pi-push'); bar.appendChild(btn); }
  else { btn.style.cssText = 'position:fixed;top:16px;right:16px;z-index:300'; document.body.appendChild(btn); }

  /* ---------- dialog ---------- */
  var back = document.createElement('div');
  back.className = 'pi-back';
  back.innerHTML =
    '<div class="pi-dialog" role="dialog" aria-modal="true" aria-labelledby="pi-title">' +
      '<div class="pi-head">' +
        '<div><h2 id="pi-title">Page information</h2><div class="pi-sub"></div></div>' +
        '<button class="pi-close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="pi-body"><div class="pi-text"></div></div>' +
    '</div>';
  document.body.appendChild(back);
  var textBox = back.querySelector('.pi-text');
  var closeBtn = back.querySelector('.pi-close');
  back.querySelector('.pi-sub').textContent = file;

  function open(){ back.classList.add('pi-open'); closeBtn.focus(); }
  function close(){ back.classList.remove('pi-open'); }
  btn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  back.addEventListener('click', function(e){ if(e.target===back) close(); });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape' && back.classList.contains('pi-open')) close();
  });

  /* ---------- find the file ---------- */
  if(location.protocol === 'file:'){
    var probe = document.createElement('object');
    probe.type = 'text/plain';
    probe.data = file;
    probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
    probe.onload = function(){
      probe.remove();
      var frame = document.createElement('iframe');
      frame.src = file;
      frame.title = file;
      textBox.appendChild(frame);
      btn.hidden = false;
    };
    probe.onerror = function(){ probe.remove(); /* no file — keep the button hidden */ };
    document.body.appendChild(probe);
  } else {
    fetch(file, { cache:'no-store' })
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); })
      .then(function(text){ textBox.textContent = text; btn.hidden = false; })
      .catch(function(){ /* no file — keep the button hidden */ });
  }
})();
