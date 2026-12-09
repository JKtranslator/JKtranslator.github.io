// Runs inside the dashboard page before a capture. Removes client names, the firm's
// name and logo, governance references and addresses. Protocol and position names stay.
// Returns any text that still matches a sensitive pattern, so the capture can stop.
(() => {
  const rules = [
    [/ENS DAO Endowment/g, 'Client A'], [/ENS Endowment/g, 'Client A'], [/ENS Foundation/g, 'Client A'],
    [/ENS DAO/g, 'Client A'], [/\bENS\b/g, 'Client A'], [/\bens\b/g, 'client-a'],
    [/Nexus Mutual/g, 'Client B'], [/\bNexus\b/g, 'Client B'], [/\bNXM\b/g, 'protocol token'], [/\bwNXM\b/g, 'protocol token'],
    [/CoW DAO/g, 'Client C'], [/Balancer DAO/g, 'Client D'],
    [/\bkarpatkey\b/gi, ''], [/\bKPK Treasury\b/g, 'Treasury desk'], [/\bkpk-proposer\b/gi, 'proposer'],
    [/\bkpk\b/gi, ''], [/\bkpk_/gi, ''],
    [/\bEP ?\d+(\.\d+)*/g, 'policy vote'], [/\bBIP-\d+/g, 'policy vote'], [/MetaGov/g, 'governance'],
    [/\bEndowment\b/g, 'Treasury'], [/\bendowment\b/g, 'treasury'],
    [/0x[a-fA-F0-9]{40}/g, '0x••••'], [/0x[a-fA-F0-9]{4,}…[a-fA-F0-9]{2,}/g, '0x••••'], [/0x[a-fA-F0-9]{8,}/g, '0x••••'],
    [/https?:\/\/[^\s]*(sslip|railway|82-70)[^\s]*/gi, ''], [/\s{2,}/g, ' '],
  ];
  const fix = (s) => rules.reduce((a, [re, to]) => a.replace(re, to), s);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  for (const el of document.querySelectorAll('input, textarea')) { if (el.value) el.value = fix(el.value); if (el.placeholder) el.placeholder = fix(el.placeholder); }
  for (const el of document.querySelectorAll('[title]')) el.title = fix(el.title);
  // the firm's logo images
  for (const img of document.querySelectorAll('img')) { if (/kpk|karpatkey/i.test(img.src + img.alt)) img.style.visibility = 'hidden'; }
  // client switcher: name the tabs by letter
  const letters = { ens: 'Client A', nexus: 'Client B', cow: 'Client C', balancer: 'Client D' };
  for (const el of document.querySelectorAll('[data-client], [data-slug]')) {
    const k = (el.dataset.client || el.dataset.slug || '').toLowerCase();
    if (letters[k] && el.children.length === 0) el.textContent = letters[k];
  }
  const tabs = [...document.querySelectorAll('#clientTabs button')];
  let k = 0;
  for (const b of tabs) { if (/house/i.test(b.textContent)) b.textContent = 'Firm-wide'; else b.textContent = 'Client ' + 'ABCDEFG'[k++]; }
  const bad = /\bENS\b|\bkpk\b|karpatkey|nexus|cow dao|balancer dao|endowment|0x[a-f0-9]{6,}|sslip|railway|\bEP \d/i;
  return document.body.innerText.split('\n').filter((l) => bad.test(l)).slice(0, 20);
})();
