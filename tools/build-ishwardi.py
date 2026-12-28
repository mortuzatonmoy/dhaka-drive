"""Turn an OpenStreetMap export of Ishwardi into dist/ish-data.js.  Usage: python3 tools/build-ishwardi.py map.osm
Game axes: metres, z to the north, x to the west, origin at Ishwardi Junction. Map data (c) OpenStreetMap contributors, ODbL."""
import xml.etree.ElementTree as E, math, sys, json, heapq, collections
LAT, LON = 24.13015, 89.06300
KX, KZ = 111320 * math.cos(math.radians(LAT)), 110770
t = E.parse(sys.argv[1]).getroot(); b = t.find('bounds').attrib
P = lambda lat, lon: (-(lon - LON) * KX, (lat - LAT) * KZ)
tags = lambda e: {k.get('k'): k.get('v') for k in e.findall('tag')}
N, NT = {}, {}
for n in t.findall('node'):
    N[n.get('id')] = P(float(n.get('lat')), float(n.get('lon'))); g = tags(n)
    if g: NT[n.get('id')] = g
W = {w.get('id'): ([r.get('ref') for r in w.findall('nd') if r.get('ref') in N], tags(w)) for w in t.findall('way')}
x1, z0 = P(float(b['minlat']), float(b['minlon'])); x0, z1 = P(float(b['maxlat']), float(b['maxlon']))
B = dict(x0=round(x0) + 6, x1=round(x1) - 6, z0=round(z0) + 6, z1=round(z1) - 6)
# The two bridges run on past the edge of the export to the far bank, and are kept whole.
xe, _ = P(24.066, 89.0203); _, za = P(24.0615, 89); _, zb = P(24.0716, 89); X = dict(x0=B['x1'] - 20, x1=round(xe), z0=round(za), z1=round(zb))
within = lambda p, q, m: q['x0'] - m <= p[0] <= q['x1'] + m and q['z0'] - m <= p[1] <= q['z1'] + m
inside = lambda p, m=0: within(p, B, m) or within(p, X, min(m, 5))
dist = lambda a, c: math.hypot(a[0] - c[0], a[1] - c[1])
def rdp(q, e):
    if len(q) < 3: return q
    a, c = q[0], q[-1]; L = dist(a, c) or 1e-9
    d = [abs((c[0]-a[0])*(p[1]-a[1]) - (c[1]-a[1])*(p[0]-a[0])) / L if L > 1e-6 else dist(a, p) for p in q[1:-1]]
    m = max(range(len(d)), key=d.__getitem__)
    return [a, c] if d[m] < e else rdp(q[:m+2], e)[:-1] + rdp(q[m+1:], e)
def cut(ids, m=0):
    """Split a node list where it leaves the area; crossing points are added on the edge."""
    out, cur = [], []
    for k, i in enumerate(ids):
        if inside(N[i], m): cur.append(i)
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    return out
KIND = ['trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service', 'track', 'path']
names, edges = [], []
use = collections.Counter(); roads = []
for i, (ids, g) in W.items():
    h = g.get('highway', '').replace('_link', '') if g.get('highway') != 'living_street' else 'living_street'
    if h == 'footway': h = 'path'
    if h not in KIND: continue
    for part in cut(ids):
        nm = g.get('name:bn') or g.get('name') or ''
        roads.append((part, KIND.index(h), '' if nm in ('road', 'jjkjki') else nm, 1 if g.get('bridge') == 'yes' else 0))
        for q in set(part): use[q] += 1
        use[part[0]] += 5; use[part[-1]] += 5
nid, nodes = {}, []
def node(i):
    if i not in nid: nid[i] = len(nodes); nodes.append(N[i])
    return nid[i]
link = collections.defaultdict(set); raw = []
for part, k, nm, br in roads:
    s = 0
    for j in range(1, len(part)):
        if use[part[j]] > 1:
            raw.append((part[s:j+1], k, nm, br)); s = j
for ids, *_ in raw: link[ids[0]].add(ids[-1]); link[ids[-1]].add(ids[0])
seen, best = set(), set()
for s in link:
    if s in seen: continue
    comp, todo = {s}, [s]
    while todo:
        for q in link[todo.pop()]:
            if q not in comp: comp.add(q); todo.append(q)
    seen |= comp
    if len(comp) > len(best): best = comp
drop = 0
for ids, k, nm, br in raw:
    if ids[0] not in best: drop += 1; continue
    q = rdp([N[i] for i in ids], .35)
    if sum(dist(a, c) for a, c in zip(q, q[1:])) < .6: continue
    if nm and nm not in names: names.append(nm)
    edges.append([node(ids[0]), node(ids[-1]), k, names.index(nm) + 1 if nm else 0, br, [round(v * 10) for p in q for v in p]])
# Railway: every track for drawing, and one through line for the trains.
rl, rails = collections.defaultdict(dict), []
for ids, g in W.values():
    if g.get('railway') != 'rail': continue
    for part in cut(ids, 160): rails.append([round(v * 10) for p in rdp([N[i] for i in part], .15) for v in p])
    for a, c in zip(ids, ids[1:]):
        if inside(N[a], 160) and inside(N[c], 160): rl[a][c] = rl[c][a] = dist(N[a], N[c])
def way(s, goal):
    D, prev, h = {s: 0}, {}, [(0, s)]
    while h:
        d, a = heapq.heappop(h)
        if a == goal: break
        if d > D[a]: continue
        for c, l in rl[a].items():
            # A train cannot turn back at a switch.
            if a in prev:
                p = N[prev[a]]; u, v = (N[a][0]-p[0], N[a][1]-p[1]), (N[c][0]-N[a][0], N[c][1]-N[a][1])
                if u[0]*v[0] + u[1]*v[1] < .5 * math.hypot(*u) * math.hypot(*v): continue
            if d + l < D.get(c, 1e18): D[c] = d + l; prev[c] = a; heapq.heappush(h, (d + l, c))
    out = [goal]
    while out[-1] != s: out.append(prev[out[-1]])
    return out[::-1]
st = min(rl, key=lambda i: dist(N[i], (0, 0)))
far = P(24.0657127, 89.0213082); south = min(rl, key=lambda i: dist(N[i], far))
north = max((i for i in rl if abs(N[i][0]) < 3000), key=lambda i: N[i][1])
main = [N[i] for i in way(south, north)]
# Buildings as their tightest rectangles.
def rect(q):
    best = None
    for a, c in zip(q, q[1:] + q[:1]):
        L = dist(a, c)
        if L < .5: continue
        ux, uz = (c[0]-a[0])/L, (c[1]-a[1])/L
        s = [p[0]*ux + p[1]*uz for p in q]; r = [-p[0]*uz + p[1]*ux for p in q]
        w, d = max(s)-min(s), max(r)-min(r)
        if best is None or w*d < best[0]:
            m, n = (max(s)+min(s))/2, (max(r)+min(r))/2; best = (w*d, m*ux - n*uz, m*uz + n*ux, w/2, d/2, math.atan2(-uz, ux))
    return best
ring = lambda ids: [N[i] for i in ids]
def holds(q, p):
    hit, j = False, len(q) - 1
    for i in range(len(q)):
        if (q[i][1] > p[1]) != (q[j][1] > p[1]) and p[0] < (q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1]) + q[i][0]: hit = not hit
        j = i
    return hit
def zone(*words): return [ring(ids) for ids, g in W.values() if any(w in ' '.join(g.values()) for w in words) and g.get('landuse') and ids[0] == ids[-1]]
GREEN, EPZ, PLANT = zone('Green City'), zone('Export Processing'), zone('Nuclear Power Plant')
blds, named = [], []
for ids, g in W.values():
    if 'building' not in g or len(ids) < 4: continue
    r = rect([N[i] for i in ids[:-1]])
    if not r or not inside(r[1:3], -8) or r[0] < 5: continue
    nm = g.get('name:bn') or g.get('name') or ''
    kind = {'train_station': 2, 'industrial': 3, 'greenhouse': 4, 'college': 5, 'school': 5}.get(g['building'], 0)
    if g.get('amenity') == 'place_of_worship': kind = 1
    if g.get('landuse') == 'industrial': kind = 3
    if kind == 0 and r[0] > 120 and any(holds(q, r[1:3]) for q in EPZ): kind = 3
    if any(holds(q, r[1:3]) for q in PLANT): kind = 10
    if g['building'] == 'dormitory': kind = 6
    if kind == 0 and r[0] > 250 and any(holds(q, r[1:3]) for q in GREEN): kind = 11
    kind = {'storage_tank': 9, 'reactor': 8}.get(g['building'], kind)
    if g.get('man_made') == 'cooling_tower': kind = 12
    if g.get('man_made') == 'cooling': kind = 14
    if g.get('building') == 'roof': kind = 13
    blds.append([round(r[1]*10), round(r[2]*10), round(r[3]*10), round(r[4]*10), round(r[5]*1000), kind])
    if nm or kind == 1: named.append([len(blds) - 1, nm, g.get('amenity') or g['building']])
poly = lambda ids, e=.5: [round(v * 10) for p in rdp([N[i] for i in ids[:-1]], e) for v in p]
water, areas = [], []
for r in t.findall('relation'):
    if tags(r).get('natural') != 'water': continue
    parts = [W[m.get('ref')][0] for m in r.findall('member') if m.get('role') == 'outer' and m.get('ref') in W]
    q = [N[i] for i in parts[0]]
    for ids in parts[1:]:
        w = [N[i] for i in ids]; q += w[1:] if dist(q[-1], w[0]) < 1 else w[::-1][1:]
    # Keep only the stretch of river beside the area.
    for ax, lim, up in ((0, B['x0'] - 400, 1), (0, X['x1'] + 500, 0), (1, B['z0'] - 500, 1), (1, B['z1'] + 500, 0)):
        out = []
        for a, c in zip(q, q[1:] + q[:1]):
            ia, ic = (a[ax] >= lim) == bool(up), (c[ax] >= lim) == bool(up)
            if ia: out.append(a)
            if ia != ic: u = (lim - a[ax]) / (c[ax] - a[ax]); out.append((a[0] + (c[0]-a[0])*u, a[1] + (c[1]-a[1])*u))
        q = out
    water.append([round(v * 10) for p in rdp(q[:-1], 2) for v in p])
for ids, g in W.values():
    if len(ids) < 4 or ids[0] != ids[-1] or not any(inside(N[i]) for i in ids): continue
    if g.get('natural') == 'water': water.append(poly(ids))
    elif g.get('leisure') in ('pitch', 'playground') or g.get('landuse') == 'recreation_ground': areas.append(['field', poly(ids)])
    elif g.get('railway') == 'platform': areas.append(['platform', poly(ids)])
    elif g.get('aeroway') in ('apron', 'helipad'): areas.append([g['aeroway'], poly(ids)])
    elif g.get('man_made') == 'water_tower': areas.append(['tower', poly(ids)])
    elif g.get('man_made') == 'cooling': areas.append(['cooling', poly(ids)])
    elif g.get('building') is None and g.get('man_made') == 'storage_tank': areas.append(['tank', poly(ids)])
    elif g.get('amenity') == 'fuel': areas.append(['fuel', poly(ids)])
lines = [[g.get('aeroway') or g.get('railway'), [round(v*10) for i in ids for v in N[i]]] for ids, g in W.values() if g.get('aeroway') in ('runway', 'taxiway') or g.get('railway') == 'platform' and ids[0] != ids[-1]]
walls = [[round(v*10) for p in rdp([N[i] for i in part], .4) for v in p] for ids, g in W.values() if g.get('barrier') == 'wall' for part in cut(ids)]
power = [[round(v*10) for i in part for v in N[i]] for ids, g in W.values() if g.get('power') == 'line' for part in cut(ids, 400)]
shops = [[round(N[i][0]*10), round(N[i][1]*10), g.get('name:bn') or g.get('name'), g.get('amenity') or g.get('shop') or g.get('office') or g.get('railway') or g.get('place') or ''] for i, g in NT.items() if (g.get('name') or g.get('name:en')) and inside(N[i]) and g.get('name') != 'jjkjki']
data = dict(bounds=B, beyond=X, names=names, nodes=[round(v*10) for p in nodes for v in p], edges=edges, rails=rails, main=[round(v*10) for p in rdp(main, .1) for v in p], buildings=[v for q in blds for v in q], named=named, water=water, areas=areas, lines=lines, walls=walls, power=power, shops=shops)
out = '// Made by tools/build-ishwardi.py. Map data (c) OpenStreetMap contributors, available under the Open Database Licence (ODbL).\n// Tenths of a metre from Ishwardi Junction; x to the west, z to the north.\nexport default ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('dist/ish-data.js', 'w').write(out)
print('bounds', B, 'nodes', len(nodes), 'edges', len(edges), 'dropped', drop, 'main', len(main), round(sum(dist(a,c) for a,c in zip(main, main[1:]))), 'station gap', round(min(dist(p,(0,0)) for p in main)), 'buildings', len(blds), 'water', len(water), 'areas', collections.Counter(a[0] for a in areas), 'size', len(out.encode()))
