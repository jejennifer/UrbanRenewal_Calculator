import re, sys, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
r = urllib.request.urlopen('http://127.0.0.1:8000/volume-calc/')
html = r.read().decode('utf-8')
print('Page OK, length:', len(html))

# Find card title h2 tags and rowspan group names in order
start = html.find("activeRightTab === 'sheet_taipei'")
end = html.find("activeRightTab === 'sheet_new_taipei'")
section = html[start:end] if end > start else html[start:]

# Find h2 card titles
h2_pattern = r'<h2[^>]*>([^<]+)</h2>'
h2_matches = [(m.start(), m.group(1).strip()) for m in re.finditer(h2_pattern, section)]

# Find rowspan group labels
rs_pattern = r'rowspan="(\d+)"[^>]*>\s*(\S+)\s*</td>'
rs_matches = [(m.start(), f"[rowspan={m.group(1)}] {m.group(2)}") for m in re.finditer(rs_pattern, section)]

# Find merged table header
th_pattern = r'colspan="2"[^>]*>([^<]+)</th>'
th_matches = [(m.start(), f"[HEADER] {m.group(1).strip()}") for m in re.finditer(th_pattern, section)]

all_items = h2_matches + rs_matches + th_matches
all_items.sort()
print("\nRendering order in 建築量體 tab:")
for pos, label in all_items:
    print(f"  {label}")
