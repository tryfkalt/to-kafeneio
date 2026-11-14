# Μικρές προσαρμογές πάνω στον παραγόμενο κώδικα των components για το πραγματικό παιχνίδι.
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
s = s.replace('ΓΥΡΟΣ ${E(v.d.num)} ΑΠΟ 4', 'ΓΥΡΟΣ ${E(__k.props.n || v.d.num)} ΑΠΟ ${E(__k.props.of || 4)}')
s = s.replace('<button class="kf-btn kf-menu" style="height: 96px; font-size: 42px; outline: 8px dotted #E3A92B; outline-offset: 6px">Συνέχεια</button>',
              '<button class="kf-btn kf-menu" data-act="pause" style="height: 96px; font-size: 42px; outline: 8px dotted #E3A92B; outline-offset: 6px">Συνέχεια</button>')
s = s.replace('<button class="kf-btn kf-menu" style="height: 86px; font-size: 36px; background: #FFFFFF">Ήχος &amp; μουσική</button>',
              '<button class="kf-btn kf-menu" data-act="mute" style="height: 86px; font-size: 36px; background: #FFFFFF">Ήχος: ${__k.props.muted ? \'κλειστός\' : \'ανοιχτός\'}</button>')
s = s.replace('<button class="kf-btn kf-menu" style="height: 86px; font-size: 36px; background: #FFFFFF">Πέτα παίκτη</button>',
              '<button class="kf-btn kf-menu" data-act="skip" style="height: 86px; font-size: 36px; background: #FFFFFF">Παράλειψη φάσης</button>')
s = s.replace('<button class="kf-btn kf-menu" style="height: 86px; font-size: 36px; background: #A8412C; color: #F7F3EA">Τέλος παιχνιδιού</button>',
              '<button class="kf-btn kf-menu" data-act="endgame" style="height: 86px; font-size: 36px; background: #A8412C; color: #F7F3EA">Τέλος παιχνιδιού</button>')
s = s.replace('ESC ή SPACE για συνέχεια', 'ESC για συνέχεια')
# Καυτό: η εισαγωγή γύρου και η παύση ακολουθούν το mode (στο σχέδιο ήταν πάντα "normal").
def _mode_in(block_name, s):
    a = s.index('C["%s"] = (function(){' % block_name)
    b = s.find('\nC["', a + 10)
    b = len(s) if b < 0 else b
    seg = s[a:b]
    n = seg.count('{"mode":"normal"')
    seg = seg.replace('{"mode":"normal"', '{"mode":(__k.props.mode || "normal")')
    assert n >= 2, (block_name, n)
    return s[:a] + seg + s[b:]
s = _mode_in('RoundIntro', s)
s = s.replace('<p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: #1E130C; animation-delay: .6s">${E(v.d.rule)}</p>',
              '<p class="kf-rise" style="margin: 0; font-weight: 800; font-size: 46px; line-height: 1.15; color: ${__k.props.mode === \'hot\' ? \'#FFF1F6\' : \'#1E130C\'}; text-shadow: ${__k.props.mode === \'hot\' ? \'0 3px 0 #1E130C\' : \'none\'}; animation-delay: .6s">${E(v.d.rule)}</p>')
s = _mode_in('H12a-Pause', s)
# Χρονόμετρο: λεπτά πάνω από 100″, χάντρες με ομαλό σβήσιμο
s = s.replace('<span class="${E(v.numCls)}" style="font-weight: 900; font-size: ${E(v.fs)}px; line-height: .9; color: ${E(v.numC)}; text-shadow: ${E(v.numGlow)}">${E(v.sec)}</span>\n    <span style="font-weight: 800; font-size: ${E(v.ls)}px; letter-spacing: 2px; color: ${E(v.lblC)}">ΔΕΥΤ.</span>',
              '<span class="${E(v.numCls)}" style="font-weight: 900; font-size: ${E(v.sec >= 100 ? Math.round(v.fs * 0.7) : v.fs)}px; line-height: .9; color: ${E(v.numC)}; text-shadow: ${E(v.numGlow)}">${E(v.sec >= 100 ? Math.floor(v.sec / 60) + \':\' + String(v.sec % 60).padStart(2, \'0\') : v.sec)}</span>\n    <span style="font-weight: 800; font-size: ${E(v.ls)}px; letter-spacing: 2px; color: ${E(v.lblC)}">${v.sec >= 100 ? \'ΛΕΠΤΑ\' : \'ΔΕΥΤ.\'}</span>')
s = s.replace('<span style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: ${E(v.bs)}px;',
              '<span class="kf-bead" style="position: absolute; left: ${E(b.x)}px; top: ${E(b.y)}px; width: ${E(v.bs)}px;')
# Νέα Δίκη (γραπτή): κείμενα εισαγωγής
s = s.replace("rule: 'Ψηφίστε κρυφά ποιος φταίει. Έχει 30″ να απολογηθεί.', ex1: 'Κατηγορείται ότι τρώει το τελευταίο κομμάτι πίτσας χωρίς να ρωτήσει.', ex2: 'ΕΝΟΧΟΣ ή ΑΘΩΟΣ;'",
              "rule: 'Ψηφίστε ποιος φταίει. Οι μάρτυρες γράφουν, εκείνος δικαιολογείται.', ex1: '«Τον είδα να τρώει την τελευταία πίτσα!»', ex2: 'Μαρτυρία ή δικαιολογία;'")
# Νέα παιχνίδια στην εισαγωγή γύρου
s = s.replace("      koutso: { num: 4, title: 'Κουτσομπολιό', fs: 104, a: '#B8336A', b: '#F6B4D1', on: '#F7F3EA', lbl: '#B8336A', rule: 'Ανώνυμες απαντήσεις. Μαντέψτε ποιος τις έγραψε.', ex1: 'Το χειρότερο ραντεβού σου σε 5 λέξεις', ex2: '«Ήρθε με τη μάνα του.»', bubble: 'Οι γιαγιάδες στο μπαλκόνι ακούνε τα πάντα.' }",
              "      koutso: { num: 4, title: 'Κουτσομπολιό', fs: 104, a: '#B8336A', b: '#F6B4D1', on: '#F7F3EA', lbl: '#B8336A', rule: 'Ανώνυμες απαντήσεις. Μαντέψτε ποιος τις έγραψε.', ex1: 'Το χειρότερο ραντεβού σου σε 5 λέξεις', ex2: '«Ήρθε με τη μάνα του.»', bubble: 'Οι γιαγιάδες στο μπαλκόνι ακούνε τα πάντα.' },\n      quiz: { num: 5, title: 'Τριβιαδόρικο', fs: 104, a: '#2F6FD0', b: '#A9C8F0', on: '#F7F3EA', lbl: '#2F6FD0', rule: 'Βρες τη σωστή, όσο πιο γρήγορα μπορείς. Μία φορά στον γύρο, κάρφωσε κάποιον να παγώσει!', ex1: 'Πού γεννήθηκε ο Ιπποκράτης;', ex2: 'Κως · Ρόδος · Σάμος · Κρήτη', bubble: 'Τα ’χω διαβάσει όλα στην εφημερίδα!' },\n      posa: { num: 6, title: 'Πόσα;', fs: 150, a: '#E0603D', b: '#F6C2B0', on: '#F7F3EA', lbl: '#C24E2E', rule: 'Γράψε έναν αριθμό. Όποιος πέσει πιο κοντά, κερδίζει.', ex1: 'Πόσες στροφές έχει ο Εθνικός Ύμνος;', ex2: '24 · 100 · 158 · 300', bubble: 'Με το μάτι, όπως τα παλιά!' },\n      crowd: { num: 7, title: 'Τι Λέει η Παρέα', fs: 90, a: '#2E9C78', b: '#BDE8D6', on: '#F7F3EA', lbl: '#2E7A5A', rule: 'Γράψε ό,τι πιστεύεις ότι θα γράψουν οι περισσότεροι. Όποιος μείνει μόνος, μαύρο πρόβατο!', ex1: 'Ένα φρούτο του καλοκαιριού', ex2: 'καρπούζι · καρπούζι · …σύκο;', bubble: 'Εδώ μέσα σκεφτόμαστε όλοι ίδια. Ελπίζω.' },\n      liar: { num: 8, title: 'Ο Καλύτερος Ψεύτης', fs: 80, a: '#8C6FE0', b: '#D6C9F6', on: '#F7F3EA', lbl: '#6A4FC0', rule: 'Γράψε ένα πειστικό ψέμα για το κενό. Μετά βρες την αλήθεια ανάμεσα στα ψέματα.', ex1: 'Στην Κέρκυρα παίζουν ακόμα ___', ex2: 'κρίκετ · πόλο με γαϊδούρια · …;', bubble: 'Εγώ ψέματα δεν λέω. Σχεδόν ποτέ.' },\n      pic: { num: 9, title: 'Θολή Εικόνα', fs: 112, a: '#1E8EC0', b: '#B3DDF2', on: '#F7F3EA', lbl: '#1E6E98', rule: 'Η εικόνα ξεσκεπάζεται λίγο λίγο. Απάντα νωρίς για πολλούς πόντους. Αν πέσεις έξω, κλειδώνεις.', ex1: 'Τι είναι αυτό;', ex2: 'ανεμόμυλος · φάρος · …;', bubble: 'Τα γυαλιά μου! Πού είναι τα γυαλιά μου;' },\n      draw: { num: 10, title: 'Ζωγράφισε', fs: 124, a: '#D9577F', b: '#F6C3D3', on: '#F7F3EA', lbl: '#B8336A', rule: 'Ένας ζωγραφίζει στο κινητό, οι άλλοι μαντεύουν. Όσο πιο γρήγορα, τόσο καλύτερα.', ex1: 'Ζωγράφισε: «Τάβλι»', ex2: 'χαρταετός; σπίτι; …ΤΑΒΛΙ!', bubble: 'Εγώ ζωγραφίζω μόνο λογαριασμούς.' }")
assert s.count('data-act=') == 4, s.count('data-act=')
open(p, 'w', encoding='utf-8').write(s)
print('patched')
