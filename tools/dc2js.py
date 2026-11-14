"""Convert .dc.html Design Components into plain JS template functions.
Usage: python3 dc2js.py out.js file1.dc.html file2.dc.html ...
Each component becomes C['Name'](props) -> HTML string."""
import re, sys, os, json

TAG = re.compile(r'<(/?)(sc-if|sc-for|dc-import)\b([^>]*)>', re.S)
ATTR = re.compile(r'([A-Za-z_$][\w:.$-]*)\s*=\s*("([^"]*)"|\'([^\']*)\')', re.S)
HOLE = re.compile(r'\{\{\s*([^}]*?)\s*\}\}')

def camel(s):
    return re.sub(r'-([a-z])', lambda m: m.group(1).upper(), s)

def path_expr(p, scope):
    p = p.strip()
    if p in ('true', 'false', 'null'):
        return p
    if re.fullmatch(r'-?\d+(\.\d+)?', p):
        return p
    if p.startswith("'") or p.startswith('"'):
        return json.dumps(p[1:-1])
    head = p.split('.')[0]
    if head in scope or head == '$index':
        return p.replace('$index', '__i' + str(len(scope)))  if head == '$index' else p
    return 'v.' + p

def text_js(s, scope):
    out = []
    pos = 0
    for m in HOLE.finditer(s):
        out.append(s[pos:m.start()].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${'))
        out.append('${E(' + path_expr(m.group(1), scope) + ')}')
        pos = m.end()
    out.append(s[pos:].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${'))
    return ''.join(out)

EVT = re.compile(r'\s+on[A-Z]\w*="\{\{[^}]*\}\}"')
def strip_events(s):
    return EVT.sub('', s)

def attrs_of(s):
    d = {}
    for m in ATTR.finditer(s):
        d[m.group(1)] = m.group(3) if m.group(3) is not None else m.group(4)
    return d

def value_js(raw, scope):
    m = HOLE.fullmatch(raw.strip())
    if m:
        return path_expr(m.group(1), scope)
    if HOLE.search(raw):
        return '`' + text_js(raw, scope).replace('${E(', '${S(') + '`'
    return json.dumps(raw)

def convert(tpl):
    scope = []
    out = []
    pos = 0
    stack = []
    for m in TAG.finditer(tpl):
        out.append(text_js(strip_events(tpl[pos:m.start()]), scope))
        pos = m.end()
        closing, name, rest = m.group(1), m.group(2), m.group(3)
        if name == 'dc-import':
            if closing:
                continue
            a = attrs_of(rest)
            comp = a.pop('name')
            props = []
            for k, val in a.items():
                if k.startswith('hint-'):
                    continue
                props.append(json.dumps(camel(k)) + ':' + value_js(val, scope))
            out.append('${C[' + json.dumps(comp) + ']({' + ','.join(props) + '})}')
        elif name == 'sc-if':
            if closing:
                out.append('` : \'\'}')
                stack.pop()
            else:
                a = attrs_of(rest)
                out.append('${' + value_js(a['value'], scope) + ' ? `')
                stack.append('if')
        elif name == 'sc-for':
            if closing:
                var = scope.pop()
                out.append('`).join(\'\')}')
                stack.pop()
            else:
                a = attrs_of(rest)
                var = a.get('as', 'item')
                lst = value_js(a['list'], scope)
                idx = '__i' + str(len(scope) + 1)
                scope.append(var)
                out.append('${(' + lst + ' || []).map((' + var + ', ' + idx + ') => `')
                stack.append('for')
    out.append(text_js(strip_events(tpl[pos:]), scope))
    return ''.join(out)

def component(path):
    src = open(path, encoding='utf-8').read()
    name = os.path.basename(path)[:-len('.dc.html')]
    body = src.split('<x-dc>', 1)[1].split('</x-dc>', 1)[0]
    body = re.sub(r'<helmet>.*?</helmet>', '', body, flags=re.S).strip()
    script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S).group(1)
    script = script.replace('class Component extends DCLogic', 'class __K')
    js = convert(body)
    jsname = name.replace('-', '_')
    return (f"C[{json.dumps(name)}] = (function(){{\n{script.strip()}\n"
            f"const __f = function {jsname}(props){{ const __k = new __K(); __k.props = props || {{}}; __k.state = (props && props.__state) || {{}}; __k.setState = function(){{}};\n"
            f"const v = __k.renderVals() || {{}};\nreturn `{js}`; }};\n__f.K = __K; return __f;\n}})();\n")

def helmet_css(path):
    src = open(path, encoding='utf-8').read()
    m = re.search(r'<helmet>(.*?)</helmet>', src, re.S)
    if not m: return ''
    css = ''.join(re.findall(r'<style>(.*?)</style>', m.group(1), re.S)).replace('body{margin:0}', '').strip()
    return css

if __name__ == '__main__':
    out = sys.argv[1]
    parts = ["// GENERATED from the design canvas by tools/dc2js.py. Do not edit by hand.\n",
             "(function(g){ const C = g.KF_C = g.KF_C || {};\n",
             "const E = (x) => x === null || x === undefined || x === false ? '' : String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;');\n",
             "const S = (x) => x === null || x === undefined ? '' : String(x);\n"]
    for p in sys.argv[2:]:
        parts.append(component(p))
    parts.append("})(typeof window !== 'undefined' ? window : globalThis);\n")
    open(out, 'w', encoding='utf-8').write(''.join(parts))
    css = '\n'.join(helmet_css(p) for p in sys.argv[2:])
    if css.strip(): open(out[:-3] + '.css', 'w', encoding='utf-8').write(css)
    print('wrote', out)
