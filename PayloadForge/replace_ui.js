const fs = require('fs');

const cssHTML = `  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&display=swap" rel="stylesheet">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" />
  <style>
    :root {
      --bg-dark: #111111;
      --bg-panel: rgba(20, 20, 20, 0.6);
      --primary: #E53935;
      --primary-hover: #ff4b4b;
      --accent: #E53935;
      --text-main: #FFFFFF;
      --text-muted: #A0A0A0;
      --border-color: rgba(255, 255, 255, 0.08);
      --font-mono: 'Consolas', 'Courier New', monospace;
      --font-sans: 'Outfit', system-ui, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-dark); color: var(--text-main); font-family: var(--font-sans); min-height: 100vh;
      background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
      background-size: 24px 24px;
    }
    .page-wrapper { max-width: 1400px; margin: 0 auto; padding: 2rem; display: flex; flex-direction: column; gap: 2.5rem; }
    .header { text-align: center; margin-bottom: 2rem; }
    .header h1 { font-size: 4rem; font-weight: 800; color: #fff; margin-bottom: 0.5rem; letter-spacing: -1px; }
    .header p { color: var(--text-muted); font-size: 1.2rem; }
    .main-grid { display: grid; grid-template-columns: 350px 1fr; gap: 3rem; }
    @media (max-width: 1024px) { .main-grid { grid-template-columns: 1fr; } }
    .panel { background: transparent; border: none; padding: 0; }
    .section-title { font-size: 1.5rem; margin-bottom: 1.5rem; color: #fff; font-weight: 600; display: flex; align-items: center; gap: 0.5rem; }
    
    .cat-tabs { display: flex; flex-wrap: wrap; gap: 1.5rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; }
    .cat-tab { color: var(--text-muted); cursor: pointer; transition: all 0.2s; font-weight: 600; font-size: 1.1rem; position: relative; padding-bottom: 0.5rem; }
    .cat-tab:hover { color: #fff; }
    .cat-tab.active { color: #fff; }
    .cat-tab.active::after { content: ''; position: absolute; bottom: -0.5rem; left: 0; width: 100%; height: 2px; background: var(--primary); }
    
    .sub-options-grid { display: grid; grid-template-columns: 1fr; gap: 0.75rem; max-height: 500px; overflow-y: auto; padding-right: 0.5rem; }
    .sub-options-grid::-webkit-scrollbar { width: 6px; }
    .sub-options-grid::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
    .sub-option { display: flex; align-items: flex-start; gap: 1rem; padding: 1rem; background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 12px; cursor: pointer; transition: all 0.2s; }
    .sub-option:hover { background: rgba(255,255,255,0.05); }
    .sub-option.selected { border-color: var(--primary); background: rgba(229, 57, 53, 0.05); }
    .sub-option-icon { font-size: 1.5rem; line-height: 1; }
    .sub-option-info { flex: 1; }
    .sub-option-label { font-weight: 600; margin-bottom: 0.25rem; color: #fff; font-size: 1.1rem; }
    .sub-option-desc { font-size: 0.9rem; color: var(--text-muted); line-height: 1.4; }
    .sub-option-check { width: 20px; height: 20px; border: 2px solid var(--border-color); border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .sub-option.selected .sub-option-check { background: var(--primary); border-color: var(--primary); }
    
    .qty-selector { display: flex; gap: 0.5rem; margin-bottom: 2rem; }
    .qty-btn { flex: 1; padding: 0.75rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); color: var(--text-muted); border-radius: 50px; cursor: pointer; transition: all 0.2s; font-weight: 600; }
    .qty-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
    .qty-btn.active { background: #fff; color: #000; border-color: #fff; }
    
    .forge-btn { width: 100%; padding: 1.2rem; background: var(--primary); color: #fff; border: none; border-radius: 50px; font-size: 1.2rem; font-weight: 800; cursor: pointer; transition: all 0.2s; display: flex; justify-content: center; align-items: center; gap: 0.5rem; text-transform: uppercase; letter-spacing: 1px; }
    .forge-btn:hover { background: var(--primary-hover); transform: translateY(-2px); box-shadow: 0 10px 20px rgba(229, 57, 53, 0.3); }
    .forge-btn.loading { opacity: 0.8; cursor: wait; transform: none; box-shadow: none; }
    
    .code-output-wrap { background: #000; border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; height: 600px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .code-output-topbar { background: #0a0a0a; padding: 0.75rem 1.5rem; display: flex; align-items: center; gap: 0.5rem; border-bottom: 1px solid #1a1a1a; }
    .code-output-topbar span { display: inline-block; width: 12px; height: 12px; border-radius: 50%; }
    .dot-red { background: #ff5f56; } .dot-yellow { background: #ffbd2e; } .dot-green { background: #27c93f; }
    .topbar-label { margin-left: 1rem; color: #666; font-family: var(--font-mono); font-size: 0.85rem; }
    .code-output { flex: 1; overflow: auto; padding: 1.5rem; background: #000; font-family: var(--font-mono); font-size: 0.95rem; line-height: 1.6; }
    .output-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #444; text-align: center; }
    .ph-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.8; color: var(--primary); font-family: 'Outfit'; font-weight: 800; }
    
    .controls-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
    .view-toggles { display: flex; background: rgba(255,255,255,0.03); border-radius: 50px; padding: 4px; border: 1px solid var(--border-color); }
    .toggle-btn { padding: 0.5rem 1.5rem; border: none; background: transparent; color: var(--text-muted); cursor: pointer; border-radius: 50px; font-weight: 600; transition: all 0.2s; }
    .toggle-btn.active { background: #fff; color: #000; }
    
    .action-buttons { display: flex; gap: 0.75rem; }
    .action-btn { padding: 0.6rem 1.2rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); color: #fff; border-radius: 50px; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; transition: all 0.2s; font-weight: 600; }
    .action-btn:hover:not(:disabled) { background: rgba(255,255,255,0.1); }
    .action-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .action-btn.save-btn { background: rgba(229, 57, 53, 0.1); border-color: rgba(229, 57, 53, 0.3); color: var(--primary); }
    .action-btn.save-btn:hover:not(:disabled) { background: var(--primary); border-color: var(--primary); color: #fff; }
    
    .share-banner { display: none; background: rgba(229, 57, 53, 0.1); border: 1px solid var(--primary); padding: 1.5rem; border-radius: 12px; margin-top: 1.5rem; align-items: center; gap: 1rem; }
    .share-banner.visible { display: flex; animation: slideDown 0.3s ease-out; }
    .share-url { font-family: var(--font-mono); color: #fff; word-break: break-all; flex: 1; font-size: 1.1rem; }
    .share-copy-btn { background: var(--primary); color: #fff; border: none; padding: 0.6rem 1.2rem; border-radius: 50px; cursor: pointer; font-weight: bold; }
    
    .stats-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-top: 3rem; }
    .stat-item { background: transparent; border-top: 2px solid var(--border-color); padding: 1.5rem 0; text-align: left; }
    .stat-value { font-size: 2.5rem; font-weight: 800; color: #fff; font-family: var(--font-sans); margin-bottom: 0.25rem; letter-spacing: -1px; }
    .stat-label { font-size: 0.9rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
    
    .footer { text-align: left; margin-top: 3rem; color: #555; font-size: 0.95rem; padding-top: 2rem; border-top: 1px solid var(--border-color); }
    
    .toast-container { position: fixed; bottom: 30px; right: 30px; display: flex; flex-direction: column; gap: 10px; z-index: 9999; }
    .toast { background: #1a1a1a; color: #fff; padding: 16px 24px; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); display: flex; align-items: center; gap: 12px; transform: translateX(120%); animation: slideIn 0.3s forwards; font-weight: 600; border: 1px solid #333; }
    .toast.hide { animation: slideOut 0.3s forwards; }
    .toast-error { border-left: 4px solid #E53935; }
    .toast-success { border-left: 4px solid #10b981; }
    .toast-info { border-left: 4px solid #3b82f6; }
    @keyframes slideIn { to { transform: translateX(0); } }
    @keyframes slideOut { to { transform: translateX(120%); } }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    .spinner { display: inline-block; width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.2); border-left-color: #fff; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="toast-container" id="toastContainer"></div>
  <div class="page-wrapper">
    <header class="header">
      <h1>PayloadForge</h1>
      <p>Edge-Case & Destructive Data Generator for QA Engineers</p>
    </header>
    <main class="main-grid">
      <aside class="panel config-panel">
        <h2 class="section-title">Configuration</h2>
        <div class="cat-tabs">
          <div class="cat-tab active" data-cat="strings">Strings / XSS</div>
          <div class="cat-tab" data-cat="numbers">Numbers</div>
          <div class="cat-tab" data-cat="files">Files / MIME</div>
          <div class="cat-tab" data-cat="auth">Web / Auth</div>
          <div class="cat-tab" data-cat="json">NoSQL / JSON</div>
        </div>
        <div class="sub-options-grid" id="subOptionsGrid"></div>
        <h2 class="section-title" style="margin-top: 2rem;">Multiplier</h2>
        <div class="qty-selector">
          <button class="qty-btn active" data-qty="1">1x</button>
          <button class="qty-btn" data-qty="3">3x</button>
          <button class="qty-btn" data-qty="5">5x</button>
          <button class="qty-btn" data-qty="10">10x</button>
        </div>
        <button class="forge-btn" id="forgeBtn">
          <span class="btn-text">Forge Payloads</span>
          <span id="selectedCount"></span>
        </button>
      </aside>
      <section class="panel output-panel">
        <div class="controls-bar">
          <div class="view-toggles">
            <button class="toggle-btn active" id="toggleRaw">Raw Text</button>
            <button class="toggle-btn" id="toggleJson">JSON Suite</button>
          </div>
          <div class="action-buttons">
            <button class="action-btn" id="copyBtn" disabled>Copy</button>
            <button class="action-btn" id="downloadBtn" disabled>Download</button>
            <button class="action-btn save-btn" id="saveBtn" disabled>Save / Share</button>
            <button class="action-btn" id="clearBtn">Clear</button>
          </div>
        </div>
        <div class="code-output-wrap">
          <div class="code-output-topbar">
            <span class="dot-red"></span><span class="dot-yellow"></span><span class="dot-green" id="statusDot"></span>
            <span class="topbar-label" id="topbarLabel">payload.txt — awaiting generation</span>
          </div>
          <div class="code-output" id="codeOutput">
            <div class="output-placeholder" id="outputPlaceholder">
              <span class="ph-icon">Q</span>
              <p>Meticulous attention to the smallest details.<br><br>Select payload types and click <strong>Forge Payloads</strong>.</p>
            </div>
            <pre id="codeBlock" style="display: none;"><code id="codeContent" class="language-text"></code></pre>
          </div>
        </div>
        <div class="share-banner" id="shareBanner">
          <span class="share-url" id="shareUrl"></span>
          <button class="share-copy-btn" id="shareCopyBtn">Copy Link</button>
        </div>
      </section>
    </main>
    <div class="stats-bar">
      <div class="stat-item"><div class="stat-value" id="statTotal">0</div><div class="stat-label">Total Forged</div></div>
      <div class="stat-item"><div class="stat-value" id="statTypes">0</div><div class="stat-label">Types Selected</div></div>
      <div class="stat-item"><div class="stat-value" id="statChars">0</div><div class="stat-label">Characters</div></div>
      <div class="stat-item"><div class="stat-value" id="statSessions">0</div><div class="stat-label">Session Forges</div></div>
    </div>
    <footer class="footer">
      <p><strong>PayloadForge</strong> &mdash; Built for QA Engineers. Payloads generated client-side. Saved payloads expire after 48 hours.</p>
    </footer>
  </div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-json.min.js"></script>`;

let php = fs.readFileSync('C:/xampp/htdocs/PayloadForge/index.php', 'utf8');

// Replace everything between <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" /> and the <script src="...prism.min.js">
const headStartStr = '<link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" />';
const scriptStartStr = '<script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>';

const p1 = php.indexOf(headStartStr);
const p2 = php.indexOf(scriptStartStr);

const newPhp = php.substring(0, p1) + cssHTML + '\n' + php.substring(p2);
fs.writeFileSync('C:/xampp/htdocs/PayloadForge/index.php', newPhp, 'utf8');
fs.writeFileSync('C:/Users/L E N O V O/OneDrive/Documents/GitHub/PayloadForge/index.php', newPhp, 'utf8');
console.log('HTML/CSS replaced successfully!');
