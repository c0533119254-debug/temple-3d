# 146.0: build the people kit from the MakeHuman CC0 base mesh.
# Usage: MH_DATA=... python3 tools/people/build_people.py kit.json ; then from the repo root, on src/main/20-living-city.js of main before 146.0: python3 tools/people/patch_fig.py kit.json
# Output: JSON with near and mid kits (indexed, quantized), used by src/main/20-living-city.js (FIG).
# Figure frame: metres, feet at y=0, facing +X, left side = +Z ... (we keep MH left = -Z so that +Z is the figure's right; only symmetry matters)
import numpy as np, json, sys, base64
import fast_simplification as fs
from scipy.spatial import cKDTree
import os
# MakeHuman data (CC0 assets): git clone --depth 1 https://github.com/makehumancommunity/makehuman ; MH_DATA=<clone>/makehuman/data
D = os.environ.get('MH_DATA', '/home/user/mh/mhrepo/makehuman/data').rstrip('/') + '/'

V = []; G = {}; cur = None
for ln in open(D + '3dobjs/base.obj'):
    if ln.startswith('v '): V.append([float(x) for x in ln.split()[1:4]])
    elif ln.startswith('g '): cur = ln.split()[1]
    elif ln.startswith('f '): G.setdefault(cur, []).append([int(t.split('/')[0]) - 1 for t in ln.split()[1:]])
V = np.array(V); NV = len(V)
W = json.load(open(D + 'rigs/default_weights.mhw'))['weights']

def tgt(name, w=1.0):
    d = np.zeros((NV, 3))
    for ln in open(D + 'targets/macrodetails/' + name):
        if ln[0] == '#' or not ln.strip(): continue
        a = ln.split(); d[int(a[0])] = [float(a[1]), float(a[2]), float(a[3])]
    return d * w

def human(g, age):
    m = V + tgt('universal-%s-%s-averagemuscle-averageweight.target' % (g, age))
    for e in ('caucasian', 'african', 'asian'):
        m = m + tgt('%s-%s-%s.target' % (e, g, age), 1 / 3)
    return m

def jc(M, n):
    idx = sorted({i for f in G[n] for i in f}); return M[idx].mean(0)

def bw(names):
    w = np.zeros(NV)
    for b in names:
        for i, x in W.get(b, []): w[i] += x
    return np.clip(w, 0, 1)

def side(names, s): return [n + s for n in names]
ARM = ['upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'] + ['finger%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)]
LOWARM = ARM[2:]
LEG = ['upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot'] + ['toe%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)]
LOWLEG = LEG[2:]

def rot(axis, ang):
    a = np.asarray(axis, float); a /= np.linalg.norm(a); c, s = np.cos(ang), np.sin(ang); x, y, z = a
    return np.array([[c + x*x*(1-c), x*y*(1-c) - z*s, x*z*(1-c) + y*s], [y*x*(1-c) + z*s, c + y*y*(1-c), y*z*(1-c) - x*s], [z*x*(1-c) - y*s, z*y*(1-c) + x*s, c + z*z*(1-c)]])

def pose(M):
    """A-pose -> arms down along the body (rotate about the forward axis), forearm a little forward."""
    M0 = M.copy(); M = M.copy()
    for s, sg, js in (('.L', 1, 'l'), ('.R', -1, 'r')):
        sh = jc(M0, 'joint-%s-shoulder' % js); el = jc(M0, 'joint-%s-elbow' % js)
        v = el - sh; cur = np.arctan2(v[1], abs(v[0])); want = np.radians(-86)
        R = rot([0, 0, 1], (want - cur) * sg)
        # the arm also points forward in the A-pose: bring it back to the side
        w = bw(side(ARM, s)) + 0.45 * bw(['shoulder01' + s]) + 0.15 * bw(['clavicle' + s])
        w = np.clip(w, 0, 1)[:, None]
        M = M * (1 - w) + w * ((M - sh) @ R.T + sh)
        el2 = jc(M, 'joint-%s-elbow' % js); hd = jc(M, 'joint-%s-hand' % js)
        f = hd - el2; fa = np.arctan2(f[2], -f[1])            # forearm forward angle (z = forward in MH)
        R2 = rot([1, 0, 0], -(np.radians(8) - fa) * 1.0)
        w2 = np.clip(bw(side(LOWARM, s)), 0, 1)[:, None]
        M = M * (1 - w2) + w2 * ((M - el2) @ R2.T + el2)
    return M

for k in list(G):  # joint groups have no weights; we pose them with the arm too by giving them the weight of the nearest body vertex
    pass

def build_variant(g, age):
    M = human(g, age)
    # pose joints too: copy weights of nearest body vertex onto joint/helper verts
    return M

# ---- the three morphs, posed ----
MALE = human('male', 'young'); FEM = human('female', 'young'); KID = human('male', 'child')
# give helper and joint vertices the bone weights of the nearest body vertex (MakeHuman weights cover body + helpers? check)
body_idx = np.array(sorted({i for f in G['body'] for i in f}))
has_w = np.zeros(NV, bool)
for b in W:
    for i, x in W[b]: has_w[i] = True
need = np.where(~has_w)[0]
tree = cKDTree(V[body_idx]); _, nn = tree.query(V[need]); src = body_idx[nn]
Wm = {}
for b in W:
    d = dict((i, x) for i, x in W[b])
    add = [(int(n), d[int(s)]) for n, s in zip(need, src) if int(s) in d]
    W[b] = W[b] + add

MALE_REST = MALE.copy()
MALE, FEM, KID = pose(MALE), pose(FEM), pose(KID)

def frame(M):
    """MH decimetres, facing +Z -> metres, facing +X, feet at 0."""
    g = jc(M, 'joint-ground')
    P = (M - g) * 0.1
    return np.stack([P[:, 2], P[:, 1], -P[:, 0]], 1)
FM, FF, FK = frame(MALE), frame(FEM), frame(KID)
FR = frame(MALE_REST)  # A-pose: hands away from the thighs, for clean decimation and mapping
HM = FM[body_idx, 1].max(); HF = FF[body_idx, 1].max(); HK = FK[body_idx, 1].max()
print('heights', HM, HF, HK, file=sys.stderr)

def J(Fr, M, n): j = jc(M, n); g = jc(M, 'joint-ground'); p = (j - g) * 0.1; return np.array([p[2], p[1], -p[0]])
joints = {}
for nm, (Fr, M) in {'M': (FM, MALE), 'F': (FF, FEM), 'K': (FK, KID)}.items():
    joints[nm] = {j: J(Fr, M, 'joint-' + j).round(4).tolist() for j in ['l-upper-leg', 'l-knee', 'l-ankle', 'l-shoulder', 'l-elbow', 'neck', 'head', 'head-2', 'l-eye', 'mouth', 'pelvis', 'spine-2']}

wy = (joints['M']['pelvis'][1] + joints['M']['spine-2'][1]) / 2 + 0.03
for nm, Fr in (('M', FM), ('F', FF), ('K', FK)):
    w2 = (joints[nm]['pelvis'][1] + joints[nm]['spine-2'][1]) / 2 + 0.03
    bi = body_idx[np.abs(Fr[body_idx, 1] - w2) < 0.01]; bi = bi[np.abs(Fr[bi, 2]) < 0.2]
    joints[nm]['waist'] = [float(Fr[bi, 0].mean()), float(w2), float(Fr[bi, 0].max() - Fr[bi, 0].min()) / 2, float(np.abs(Fr[bi, 2]).max())]
# ---- labels per original vertex ----
PT = dict(SKIN=0, TOP=1, BOT=2, HAIR=3, ACC=4, SHOE=5, EYE=6, SLV=7, LEG=8, KIP=9, WHITE=10, FARM=11, THIGH=12, SCALP=13, BROW=14, LIP=15, SCLERA=16, BEARD=17)
groups = {
    'TOP': ['spine01', 'spine02', 'spine03', 'spine04', 'spine05', 'breast.L', 'breast.R', 'clavicle.L', 'clavicle.R', 'shoulder01.L', 'shoulder01.R'],
    'BOT': ['pelvis.L', 'pelvis.R', 'root'],
    'THIGH': side(['upperleg01', 'upperleg02'], '.L') + side(['upperleg01', 'upperleg02'], '.R'),
    'LEG': side(['lowerleg01', 'lowerleg02'], '.L') + side(['lowerleg01', 'lowerleg02'], '.R'),
    'SHOE': side(['foot'] + ['toe%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)], '.L') + side(['foot'] + ['toe%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)], '.R'),
    'SLV': side(['upperarm01'], '.L') + side(['upperarm01'], '.R'),
    'FARM': side(['upperarm02', 'lowerarm01', 'lowerarm02'], '.L') + side(['upperarm02', 'lowerarm01', 'lowerarm02'], '.R'),
    'SKIN': side(['wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'] + ['finger%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)], '.L') + side(['wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'] + ['finger%d-%d' % (a, b) for a in range(1, 6) for b in range(1, 4)], '.R') + ['neck01', 'neck02', 'neck03', 'head', 'jaw'] + [b for b in W if any(b.startswith(p) for p in ('oculi', 'oris', 'levator', 'orbicularis', 'risorius', 'special', 'tongue', 'eye'))],
}
score = np.zeros((NV, len(groups))); gn = list(groups)
for k, names in enumerate(gn): score[:, k] = bw(groups[names]) if False else 0
for k, g in enumerate(gn):
    for b in groups[g]:
        for i, x in W.get(b, []): score[i, k] += x
lab = np.array([PT[gn[k]] for k in score.argmax(1)])
# head-ness (for the shader: head vertices are not widened)
headw = bw(['head', 'jaw', 'neck03'] + [b for b in W if any(b.startswith(p) for p in ('oculi', 'oris', 'levator', 'orbicularis', 'risorius', 'special', 'tongue', 'eye'))])
F = FM
eye = np.array(joints['M']['l-eye']); mouth = np.array(joints['M']['mouth']); head = np.array(joints['M']['head']); head2 = np.array(joints['M']['head-2'])
x, y, z = F[:, 0], F[:, 1], F[:, 2]
ishead = headw > 0.5
# scalp: above a slanted line (high at the forehead, low at the back), on the head
hairline = eye[1] + 0.045 + (eye[0] - x) * 0.55
scalp = ishead & (y > hairline) & (y > eye[1] + 0.02 - 0.0)
# sideburn/back of head down to the ears' bottom
back = ishead & (x < head[0] - 0.015) & (y > mouth[1] + 0.01)
scalp |= back
lab[scalp] = PT['SCALP']
brow = ishead & (np.abs(np.abs(z) - abs(eye[2])) < 0.032) & (y > eye[1] + 0.012) & (y < eye[1] + 0.03) & (x > eye[0] - 0.035)
lab[brow & ~scalp] = PT['BROW']
lip = ishead & (np.abs(z) < 0.026) & (np.abs(y - (mouth[1] - 0.002)) < 0.009) & (x > mouth[0] - 0.02)
lab[lip] = PT['LIP']
# beard area: lower face front and jaw, below the cheekbones; shown only with the BD bit
beard = ishead & ~lip & (y < eye[1] - 0.035) & (x > head[0] - 0.035) & ~scalp
lab[beard] = PT['BEARD']

# limb weights for the gait shader: lg (side*1 leg, side*2 arm), wLimb, wLow
def limbw(s):
    return bw(side(LEG, s)), bw(side(LOWLEG, s)), bw(side(ARM, s)) + 0.35 * bw(['shoulder01' + s]), bw(side(LOWARM, s))
lgL, llL, arL, alL = limbw('.L'); lgR, llR, arR, alR = limbw('.R')
# MH .L = +x in MH = -z here
LG = np.zeros(NV); WL = np.zeros(NV); WLO = np.zeros(NV)
for wleg, wlow, wa, wal, s in ((lgL, llL, arL, alL, -1), (lgR, llR, arR, alR, 1)):
    m = wleg > np.maximum(WL, 0.02); LG[m] = s * 1; WL[m] = wleg[m]; WLO[m] = wlow[m]
    m = (wa > np.maximum(WL, 0.02)); LG[m] = s * 2; WL[m] = np.clip(wa[m], 0, 1); WLO[m] = wal[m]

# ---- skin for the tour figures (UE-style skeleton of chars/kohen.glb) ----
UEB = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']
def ue_of(b):
    sd = '_l' if b.endswith('.L') else '_r' if b.endswith('.R') else ''
    n = b[:-2] if sd else b
    if n in ('root', 'pelvis'): return 'pelvis'
    if n in ('spine05', 'spine04'): return 'spine_01'
    if n == 'spine03': return 'spine_02'
    if n in ('spine02', 'spine01', 'breast'): return 'spine_03' if n != 'breast' else 'spine_03'
    if n.startswith('neck'): return 'neck_01'
    if n in ('clavicle', 'shoulder01'): return 'clavicle' + sd
    if n.startswith('upperarm'): return 'upperarm' + sd
    if n.startswith('lowerarm'): return 'lowerarm' + sd
    if n in ('wrist',) or n.startswith('metacarpal') or n.startswith('finger'): return 'hand' + sd
    if n.startswith('upperleg'): return 'thigh' + sd
    if n.startswith('lowerleg'): return 'calf' + sd
    if n == 'foot': return 'foot' + sd
    if n.startswith('toe'): return 'ball' + sd
    return 'Head'
SKW = np.zeros((NV, len(UEB)))
for b, lst in W.items():
    k = UEB.index(ue_of(b))
    for i, x in lst: SKW[i, k] += x
SKW[SKW.sum(1) == 0, UEB.index('spine_02')] = 1
# ---- the meshes ----
def tris(faces):
    out = []
    for f in faces:
        for k in range(1, len(f) - 1): out.append([f[0], f[k], f[k + 1]])
    return np.array(out)

def decimate(idx_faces, target):
    """Decimate a sub-mesh of the original vertices; return (orig index of nearest vertex per new vertex, new positions, faces)."""
    T = tris(idx_faces); used = np.unique(T); remap = -np.ones(NV, int); remap[used] = np.arange(len(used))
    P = FR[used]; Fc = remap[T]
    red = max(0.0, 1 - target / len(Fc))
    if red > 0:
        P2, F2 = fs.simplify(P.astype(np.float32), Fc.astype(np.int32), target_reduction=red, agg=7)
    else:
        P2, F2 = P, Fc
    _, nn = cKDTree(P).query(P2)
    o = used[nn]
    return o, np.asarray(P2) + (FM[o] - FR[o]), F2

parts = []  # each: (orig_idx, pos, faces, pt_override, gp, offset)
def add(orig, P, Fc, gp=-1, pt=None, off=0.0, push=None):
    parts.append(dict(orig=orig, P=P, F=Fc, gp=gp, pt=pt, off=off, push=push))

B = dict(TR=0, SK=1, JK=2, LS=3, HS=4, HL=5, TI=6, BD=7, BL=8, KP=9, HT=10, RB=11, SV=12, AV=13, MG=14, ST=15)

def face_sel(group, cond):
    return [f for f in G[group] if all(cond[i] for i in f)]

def kit(level):
    global parts; parts = []
    nb = dict(near=820, mid=180)[level]
    body_faces = [f for f in G['body']]
    o, P, Fc = decimate(body_faces, nb); add(o, P, Fc)
    if level == 'near':
        for e in ('helper-l-eye', 'helper-r-eye'):
            o, P, Fc = decimate(G[e], 12); add(o, P, Fc, pt='EYEBALL')
    # shoes: a smooth shell over the foot (hidden for bare feet in the shader)
    shm = (lab == PT['SHOE'])
    sf = [f for f in G['body'] if all(shm[i] for i in f)]
    if level == 'near': o, P, Fc = decimate(sf, 40); add(o, P, Fc, pt=20, off=0.007, push='shoe')
    # skirt (helper-skirt), cut at mid-calf
    ys = FM[:, 1]
    sk = [f for f in G['helper-skirt']]
    o, P, Fc = decimate(sk, dict(near=64, mid=16)[level]); add(o, P, Fc, gp=B['SK'], pt=PT['BOT'], off=0.012, push='skirt')
    # robe (ketonet): torso+arms shell + long skirt to the ankle
    o, P, Fc = decimate(sk, dict(near=64, mid=16)[level]); add(o, P, Fc, gp=B['RB'], pt=PT['TOP'], off=0.016, push='robe')
    torso_cond = np.isin(lab, [PT['TOP'], PT['SLV'], PT['FARM'], PT['BOT']]) | (np.isin(lab, [PT['THIGH']]) & (ys > 0))
    tf = [f for f in G['body'] if all(torso_cond[i] for i in f)]
    if level == 'near': o, P, Fc = decimate(tf, 140); add(o, P, Fc, gp=B['RB'], pt=PT['TOP'], off=0.012)
    # jacket: same shell, slightly larger, with a V opening at the chest
    if level == 'near': o, P, Fc = decimate(tf, 150); add(o, P, Fc, gp=B['JK'], pt=PT['ACC'], off=0.009, push='jacket')
    # hair: long hair from helper-hair (only the part below the ears and behind), short hair = scalp colour
    # long hair: the scalp and the back of the head, a little out (the fall to the shoulders is added in JS)
    hairm = (lab == PT['SCALP'])
    hf = [f for f in G['body'] if all(hairm[i] for i in f)]
    o, P, Fc = decimate(hf, dict(near=70, mid=16)[level]); add(o, P, Fc, gp=B['HL'], pt=PT['HAIR'], off=0.011)
    # tichel: scalp + back of the head + ears, further out
    jmh = joints['M']; ex, ey = jmh['l-eye'][0], jmh['l-eye'][1]
    tim = (headw > 0.5) & ((lab == PT['SCALP']) | ((FM[:, 0] < ex - 0.045) & (FM[:, 1] > jmh['mouth'][1] - 0.035)))
    tf2 = [f for f in G['body'] if all(tim[i] for i in f)]
    o, P, Fc = decimate(tf2, dict(near=70, mid=20)[level]); add(o, P, Fc, gp=B['TI'], pt=PT['ACC'], off=0.016)
    # kippah: small cap from scalp vertices at the crown
    crown = (lab == PT['SCALP'])
    cf = [f for f in G['body'] if all(crown[i] for i in f)]
    o, P, Fc = decimate(cf, dict(near=40, mid=10)[level]); add(o, P, Fc, gp=B['KP'], pt=PT['KIP'], off=0.004, push='kippah')
    return parts

def finalize(parts, level):
    # vertex attributes: pos(M) dF dK  fv(lg pt gp hd) fw(wLimb wLow pivotY lowPivotY)
    pos = []; dF = []; dK = []; fv = []; fw = []; idx = []; ski = []; skw = []; base = 0
    jm = joints['M']
    for p in parts:
        o = p['orig']; P = np.asarray(p['P'], float); n = len(P)
        dfo = FF[o] - FM[o]; dko = FK[o] - FM[o]
        # offset along the normal (computed from the morph-free mesh)
        nrm = np.zeros((n, 3)); Fc = np.asarray(p['F'])
        tri = P[Fc]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        for k in range(3): np.add.at(nrm, Fc[:, k], fn)
        nrm /= np.maximum(1e-9, np.linalg.norm(nrm, axis=1))[:, None]
        P = P + nrm * p['off']
        keep = np.ones(len(Fc), bool)
        pu = p['push']
        if pu in ('skirt', 'robe'):
            # flare below the hips; skirt to mid-calf, robe to the ankle
            hip = jm['l-upper-leg'][1]; knee = jm['l-knee'][1]; ank = jm['l-ankle'][1]
            bottom = (knee + ank) / 2 - 0.02 if pu == 'skirt' else 0.04
            top = P[:, 1].max(); lo = P[:, 1].min()
            # remap y linearly from [lo, top] to [bottom, top]
            P[:, 1] = bottom + (P[:, 1] - lo) * (top - bottom) / (top - lo)
            t = np.clip((hip - P[:, 1]) / (hip - bottom), 0, 1)
            P[:, 0] *= 1 + 0.08 * t; P[:, 2] *= 1 + 0.16 * t
            if pu == 'robe':
                keep &= np.ones(len(Fc), bool)
        vfaces = None
        if pu == 'jacket':
            # the V at the chest shows the shirt (TOP colour) instead of a hole
            ctr = P[Fc].mean(1); sh = jm['l-shoulder'][1]
            vfaces = (ctr[:, 0] > 0.05) & (np.abs(ctr[:, 2]) < 0.012 + 0.05 * np.clip((ctr[:, 1] - (sh - 0.22)) / 0.2, 0, 1)) & (ctr[:, 1] > sh - 0.22) & (ctr[:, 1] < sh + 0.08)
        if pu == 'shoe':
            # a little thicker at the sole
            P[:, 1] = np.maximum(P[:, 1] - 0.004, 0.0)
        if pu == 'hair':
            # long hair: only the back half and the top
            ctr = P[Fc].mean(1); hx = jm['head'][0]
            keep &= (ctr[:, 0] < hx + 0.03) | (ctr[:, 1] > jm['l-eye'][1] + 0.06)
        if pu == 'tichel':
            ctr = P[Fc].mean(1)
            keep &= ((ctr[:, 1] > jm['mouth'][1] + 0.01) & (ctr[:, 0] < jm['l-eye'][0] - 0.035 + (ctr[:, 1] - jm['l-eye'][1]) * 0.6)) | (ctr[:, 1] > jm['l-eye'][1] + 0.05)
            keep &= ctr[:, 1] > jm['neck'][1] - 0.03
        if pu == 'kippah':
            ctr = P[Fc].mean(1); top = P[:, 1].max(); hx = jm['head'][0]
            keep &= (ctr[:, 1] > top - 0.055) & (np.abs(ctr[:, 0] - (hx - 0.02)) < 0.07)
        if pu == 'avnet':
            ctr = P[Fc].mean(1); wy = (jm['pelvis'][1] + jm['spine-2'][1]) / 2 + 0.03
            keep &= np.abs(ctr[:, 1] - wy) < 0.035
        Fc = Fc[keep]
        usedv = np.unique(Fc); rm = -np.ones(n, int); rm[usedv] = np.arange(len(usedv)); Fc = rm[Fc]
        P = P[usedv]; o = o[usedv]; dfo = dfo[usedv]; dko = dko[usedv]; n = len(P)
        pt = (np.where(lab[o] == PT['TOP'], 18, np.where(lab[o] == PT['FARM'], 19, lab[o])) if level == 'mid' else lab[o]) if p['pt'] is None else (np.full(n, p['pt']) if p['pt'] != 'EYEBALL' else None)
        if vfaces is not None and pt is not None:
            vv = np.unique(Fc[vfaces[keep] if len(vfaces) == len(keep) else vfaces]); pt = pt.copy(); pt[vv] = PT['TOP']
        if p['pt'] == 'EYEBALL':
            # iris = the part that looks forward
            c = P.mean(0); d = P - c; d /= np.linalg.norm(d, axis=1)[:, None]
            pt = np.where(d[:, 0] > 0.82, PT['EYE'], PT['SCLERA'])
        hd = ((headw[o] > 0.5) | (p['gp'] in (B['HL'], B['TI'], B['KP']))).astype(float)
        lg = LG[o].copy(); wl = WL[o].copy(); wlo = WLO[o].copy()
        if p['gp'] in (B['SK'],) or p['push'] in ('skirt', 'robe'): lg[:] = 0; wl[:] = 0; wlo[:] = 0
        if p['gp'] in (B['HL'], B['TI'], B['KP'], B['AV']): lg[:] = 0; wl[:] = 0; wlo[:] = 0
        piv = np.where(np.abs(lg) > 1.5, jm['l-shoulder'][1], jm['l-upper-leg'][1])
        lpiv = np.where(np.abs(lg) > 1.5, jm['l-elbow'][1], jm['l-knee'][1])
        sw = SKW[o]; top = np.argsort(-sw, axis=1)[:, :4]; tw = np.take_along_axis(sw, top, 1); tw = tw / np.maximum(1e-9, tw.sum(1))[:, None]
        if p['gp'] in (B['HL'], B['TI'], B['KP']): top[:] = UEB.index('Head'); tw[:] = [1, 0, 0, 0]
        ski.append(top); skw.append(np.round(tw * 255))
        pos.append(P); dF.append(dfo); dK.append(dko)
        fv.append(np.stack([lg, pt, np.full(n, p['gp']), hd], 1))
        fw.append(np.stack([wl, wlo, piv, lpiv], 1))
        idx.append(Fc + base); base += n
    pos = np.concatenate(pos); dF = np.concatenate(dF); dK = np.concatenate(dK); fv = np.concatenate(fv); fw = np.concatenate(fw); idx = np.concatenate(idx)
    ski = np.concatenate(ski); skw = np.concatenate(skw)
    return dict(n=len(pos), t=len(idx), pos=pos, dF=dF, dK=dK, fv=fv, fw=fw, idx=idx, ski=ski, skw=skw)

out = {'heights': dict(M=float(HM), F=float(HF), K=float(HK)), 'joints': joints}
for lev in ('near', 'mid'):
    K = finalize(kit(lev), lev)
    print(lev, 'verts', K['n'], 'tris', K['t'], file=sys.stderr)
    def q(a, s): return base64.b64encode(np.round(np.asarray(a) * s).astype(np.int16).tobytes()).decode()
    out[lev] = dict(n=K['n'], t=K['t'],
        pos=q(K['pos'], 10000), dF=q(K['dF'], 10000), dK=q(K['dK'], 10000),
        fv=base64.b64encode(np.asarray(K['fv'], np.int8).tobytes()).decode(),
        fw=q(K['fw'] * [1, 1, 1, 1], 10000),
        idx=base64.b64encode(np.asarray(K['idx'], np.uint16).tobytes()).decode())
    if lev == 'near':
        out[lev]['ski'] = base64.b64encode(np.asarray(K['ski'], np.uint8).tobytes()).decode(); out[lev]['skw'] = base64.b64encode(np.asarray(K['skw'], np.uint8).tobytes()).decode(); out['bones'] = UEB
json.dump(out, open(sys.argv[1], 'w'))
