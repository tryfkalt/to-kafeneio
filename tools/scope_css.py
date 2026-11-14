# Το CSS του H01 (τίτλος) ορίζει ξανά κοινές κλάσεις (.kf-sign, .kf-bulb…). Το «κλειδώνουμε» κάτω από .h01.
import re, sys
p = sys.argv[1]
css = open(p, encoding='utf-8').read()
out, i = [], 0
def scope_block(block, depth=0):
    res, i = [], 0
    while i < len(block):
        j = block.find('{', i)
        if j < 0: res.append(block[i:]); break
        sel = block[i:j].strip()
        # βρες το ταιριαστό }
        d, k = 1, j + 1
        while d and k < len(block):
            if block[k] == '{': d += 1
            elif block[k] == '}': d -= 1
            k += 1
        inner = block[j + 1:k - 1]
        if sel.startswith('@keyframes'):
            res.append(sel + '{' + inner + '}')
        elif sel.startswith('@media') or sel.startswith('@supports'):
            res.append(sel + '{' + scope_block(inner, depth + 1) + '}')
        else:
            sels = [s.strip() for s in sel.split(',')]
            sels = [s if s.startswith('.kf-menu') or s.startswith('.h01') else '.h01 ' + s for s in sels]
            res.append(','.join(sels) + '{' + inner + '}')
        i = k
    return '\n'.join(res)
open(p, 'w', encoding='utf-8').write(scope_block(css))
print('scoped')
