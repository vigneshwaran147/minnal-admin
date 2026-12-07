# Builds a single self-contained HTML file from the Expo web export in dist/
import base64, glob, os, re
d = 'dist'
js = open(glob.glob(f'{d}/_expo/static/js/web/entry-*.js')[0], encoding='utf8').read()
def uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(open(path, 'rb').read()).decode()
for rel, mime in [(p, 'image/jpeg') for p in glob.glob(f'{d}/assets/assets/logo.*.jpg')] + [(p, 'font/ttf') for p in glob.glob(f'{d}/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.*.ttf')]:
    js = js.replace('/' + rel[len(d) + 1:], uri(rel, mime))
js = js.replace('</script', '<\\/script')
shim = """<script>
// Lets the app run from a local file: URL changes are allowed to fail silently.
['pushState','replaceState'].forEach(function(k){var o=history[k];history[k]=function(){try{return o.apply(history,arguments)}catch(e){}}});
</script>"""
html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<title>Minnal Admin</title>
<meta name="claude:search" content="Mobile-style admin app prototype for a canteen business. Sign in as admin or a site manager, then record cash, UPI and card sales, track stock, staff, rent, salaries and vendors. Navy and orange phone layout with sample data.">
<style>html,body{{height:100%;margin:0}}body{{overflow:hidden;background:#EDE6D6}}#root{{display:flex;height:100%;flex:1}}</style>
{shim}</head>
<body><div id="root"></div>
<script>{js}</script>
</body></html>"""
open('Minnal-Admin-Prototype.html', 'w', encoding='utf8').write(html)
print(len(html) // 1024, 'KB')
