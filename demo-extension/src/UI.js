"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWebview = getWebview;
function getWebview() {
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Coding Assistant</title>
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css">
<style>
  body { margin:0; font-family: var(--vscode-font-family); background:#1e1e1e; color:#ddd; display:flex; flex-direction:column; height:100vh; }
  #chat { flex:1; overflow-y:auto; padding:14px; }
  .msg { position:relative; padding:10px 40px 10px 14px; margin:10px 0; border-radius:8px; line-height:1.5; }
  .msg.user { background:#2a2d2e; }
  .msg.bot  { background:#252526; border:1px solid #333; }
  .msg pre { background:#0d1117; padding:10px; border-radius:6px; overflow-x:auto; }
  .copy-btn {
    position:absolute; top:6px; right:6px;
    background:transparent; color:#888;
    border:1px solid #444; border-radius:4px;
    padding:2px 8px; font-size:11px; cursor:pointer;
  }
  .copy-btn:hover { color:#fff; border-color:#888; }
  #inputBar { display:flex; gap:6px; padding:8px; border-top:1px solid #333; background:#252526; }
  #prompt { flex:1; padding:8px; background:#1e1e1e; color:#ddd; border:1px solid #444; border-radius:6px; resize:none; min-height:38px; max-height:120px; }
  button.action { background:#0e639c; color:#fff; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; }
  button.action:hover { background:#1177bb; }
  #fileBtn { background:transparent; color:#ddd; border:1px solid #444; padding:6px 10px; border-radius:6px; cursor:pointer; }
  #fileName { font-size:11px; color:#888; padding:4px 8px; }
</style>
</head>
<body>
  <div id="chat"></div>
  <div id="fileName"></div>
  <div id="inputBar">
    <input type="file" id="fileInput" style="display:none" accept=".txt,.md,.pdf"/>
    <button id="fileBtn" title="Attach file">📎</button>
    <textarea id="prompt" placeholder="Ask anything..."></textarea>
    <button class="action" id="sendBtn">Send</button>
    <button class="action" id="newBtn">New</button>
  </div>

<script>
  const vscode = acquireVsCodeApi();
  const chatEl = document.getElementById('chat');
  const promptEl = document.getElementById('prompt');
  const fileInput = document.getElementById('fileInput');
  const fileNameEl = document.getElementById('fileName');
  let attachedFile = null;

  function renderMessage(role, text) {
    const wrap = document.createElement('div');
    wrap.className = 'msg ' + role;

    const body = document.createElement('div');
    body.innerHTML = (role === 'bot') ? marked.parse(text || '') : escapeHtml(text || '');

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = '📋';
    copyBtn.title = 'Copy';
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✅';
        setTimeout(() => copyBtn.textContent = '📋', 1200);
      } catch (e) { copyBtn.textContent = '❌'; }
    };

    wrap.appendChild(copyBtn);
    wrap.appendChild(body);
    chatEl.appendChild(wrap);
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  document.getElementById('sendBtn').onclick = send;
  document.getElementById('newBtn').onclick = () => vscode.postMessage({ type: 'newChat' });
  document.getElementById('fileBtn').onclick = () => fileInput.click();

  promptEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });

  fileInput.addEventListener('change', async () => {
    const f = fileInput.files[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    let bin = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    attachedFile = { name: f.name, base64: btoa(bin) };
    fileNameEl.textContent = '📎 ' + f.name;
  });

  function send() {
    const text = promptEl.value.trim();
    if (!text && !attachedFile) return;
    renderMessage('user', text);
    vscode.postMessage({ type: 'user', text, file: attachedFile });
    promptEl.value = '';
    attachedFile = null;
    fileNameEl.textContent = '';
  }

  window.addEventListener('message', e => {
    const m = e.data;
    if (m.type === 'bot') renderMessage('bot', m.text);
    if (m.type === 'chatCleared') chatEl.innerHTML = '';
    if (m.type === 'loadHistory') {
      chatEl.innerHTML = '';
      for (const msg of (m.history || [])) {
        const t = msg.parts?.[0]?.text;
        if (!t) continue;
        renderMessage(msg.role === 'user' ? 'user' : 'bot', t);
      }
    }
  });
</script>
</body>
</html>`;
}
//# sourceMappingURL=UI.js.map