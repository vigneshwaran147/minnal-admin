# Builds a standalone HTML page from the iOS Design prototype (Main.dc.html) with a tiny template runtime.
import base64, re, sys
src = open(sys.argv[1], encoding='utf8').read()
out = sys.argv[2]
logo_path = sys.argv[3]
logo = 'data:image/jpeg;base64,' + base64.b64encode(open(logo_path, 'rb').read()).decode()
src = src.replace('/_blob/d79e9e581bd3635cbb9f4a8d4edfe56c', logo)
helmet = re.search(r'<helmet>([\s\S]*?)</helmet>', src).group(1)
body = re.search(r'<x-dc>([\s\S]*?)</x-dc>', src).group(1)
body = re.sub(r'<helmet>[\s\S]*?</helmet>', '', body)
logic = re.search(r"data-dc-script[^>]*>([\s\S]*?)</script>", src).group(1)
assert '</script' not in body and '</script' not in logic

RUNTIME = r"""
(function(){
  class DCLogic { constructor(props){ this.props = props || {}; } setState(p){ var n = typeof p === 'function' ? p(this.state) : p; Object.assign(this.state, n); schedule(); } }
  window.DCLogic = DCLogic;
  var tpl = new DOMParser().parseFromString('<body>' + document.getElementById('tpl').textContent + '</body>', 'text/html').body;
  var Comp = new Function('DCLogic', document.getElementById('logic').textContent + ';return Component;')(DCLogic);
  var inst = new Comp({});
  var app = document.getElementById('app');
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function look(scope, expr){
    if (expr === 'true') return true; if (expr === 'false') return false;
    var parts = expr.split('.'), v;
    for (var s = scope; s; s = s.__up) { if (parts[0] in s) { v = s[parts[0]]; break; } }
    for (var i = 1; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function sole(str){ var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }
  function fill(str, scope){ return str.replace(HOLE, function(_, e){ var v = look(scope, e); return v == null ? '' : String(v); }); }
  function renderNode(node, scope, parent){
    if (node.nodeType === 3) { parent.appendChild(document.createTextNode(fill(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-if') { var e = sole(node.getAttribute('value') || ''); if (e != null && look(scope, e)) kids(node, scope, parent); return; }
    if (tag === 'sc-for') {
      var le = sole(node.getAttribute('list') || ''); var alias = node.getAttribute('as'); var list = le ? look(scope, le) : [];
      (list || []).forEach(function(item){ var sc = { __up: scope }; sc[alias] = item; kids(node, sc, parent); });
      return;
    }
    var el = document.createElementNS(node.namespaceURI, tag);
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], name = a.name, val = a.value;
      if (name.indexOf('hint-placeholder') === 0) continue;
      if (/^on[a-z]+$/i.test(name) && sole(val)) {
        (function(fn, evt){ el.addEventListener(evt, function(ev){ if (typeof fn === 'function') fn(ev); }); })(look(scope, sole(val)), name.slice(2).toLowerCase());
        continue;
      }
      var out = fill(val, scope);
      if (name === 'value' && tag === 'input') { el.value = out; el.setAttribute('value', out); continue; }
      try { el.setAttribute(name, out); } catch (x) {}
    }
    kids(node, scope, el);
    parent.appendChild(el);
  }
  function kids(node, scope, parent){ for (var c = node.firstChild; c; c = c.nextSibling) renderNode(c, scope, parent); }
  var queued = false;
  function schedule(){ if (queued) return; queued = true; Promise.resolve().then(function(){ queued = false; render(); }); }
  var lastScreen = null;
  function render(){
    var ae = document.activeElement, aid = ae && ae.id, sel = ae && ae.selectionStart;
    var scr = [], all = app.querySelectorAll('*');
    if (inst.state.screen === lastScreen) all.forEach(function(el, i){ if (el.scrollTop || el.scrollLeft) scr.push([i, el.scrollTop, el.scrollLeft]); });
    var frag = document.createDocumentFragment();
    kids(tpl, { __up: null }.__up ? null : Object.assign({ __up: null }, inst.renderVals()), frag);
    app.replaceChildren(frag);
    var all2 = app.querySelectorAll('*');
    scr.forEach(function(s){ var el = all2[s[0]]; if (el) { el.scrollTop = s[1]; el.scrollLeft = s[2]; } });
    lastScreen = inst.state.screen;
    if (aid) { var n = document.getElementById(aid); if (n) { n.focus(); try { if (sel != null) n.setSelectionRange(sel, sel); } catch (x) {} } }
    fit();
  }
  function fit(){
    var root = app.firstElementChild; if (!root) return;
    var small = window.innerWidth <= 500;
    if (small) { root.style.width = '100%'; root.style.height = window.innerHeight + 'px'; root.style.borderRadius = '0'; root.style.boxShadow = 'none'; root.style.transform = ''; }
    else { var sc = Math.min(1, (window.innerHeight - 24) / 844); root.style.width = '390px'; root.style.height = '844px'; root.style.borderRadius = '28px'; root.style.boxShadow = '0 20px 60px rgba(23,32,107,0.25)'; root.style.transformOrigin = 'top center'; root.style.transform = 'scale(' + sc + ')'; app.style.height = Math.round(844 * sc) + 'px'; }
  }
  window.addEventListener('resize', fit);
  render();
})();
"""
html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Minnal">
<title>Minnal Admin</title>
{helmet}
<style>html,body{{margin:0;min-height:100%;background:#EDE6D6}}#app{{width:100%;display:flex;justify-content:center;padding:12px 0;box-sizing:border-box}}@media (max-width:500px){{#app{{padding:0;display:block}}}}button{{-webkit-tap-highlight-color:transparent}}</style>
</head><body>
<div id="app"></div>
<script type="text/template" id="tpl">{body}</script>
<script type="text/plain" id="logic">{logic}</script>
<script>{RUNTIME}</script>
</body></html>"""
open(out, 'w', encoding='utf8').write(html)
print(len(html) // 1024, 'KB')
