"""쪽 내용 파일(pages.html) → 단권화 HTML 한 파일.

    python scripts/build.py pages.html --style hand --unit "VII. 전기와 자기" --foot "중2 과학" --out 단권화_전기의발생.html

- pages.html 에는 <section class="page" data-title="큰 제목" data-kw="키워드 · 키워드"> … </section> 를 쪽마다 하나씩 씁니다.
  section 안에는 단 내용만 씁니다(위 띠, 큰 제목, 아래 띠, 쪽 번호는 이 스크립트가 넣습니다).
- --style  모양: hand(손글씨 노트) · lined(줄노트) · clean(깔끔한 정리) · mono(흑백 인쇄)
           gungseo(궁서체) · serif(명조) · round(둥근 글씨)
- --layout 짜임: two(두 단, 기본) · memo(필기 칸: 왼쪽 단에만 정리, 오른쪽은 학생이 쓰는 칸) · cornell(코넬 노트: 왼쪽 질문 칸 + 정리 + 아래 한 줄 요약)
           한 장 짜임: dense(촘촘 세 단) · mandal(만다라트) · tree(가지 지도)
- --pad    필기 칸 채움(memo 일 때): blank(빈칸, 기본) · lines(줄) · dots(점 모눈)
           옵션을 빼면 hand · two 입니다(assets/preset.json 이 있으면 거기 적힌 모양과 짜임).
- --blank  빈칸 채우기 판: 형광펜 낱말(class="hl")을 번호 붙은 빈칸으로 바꾸고 마지막에 정답 쪽을 붙입니다.
- --unit: 위 띠 왼쪽(대단원 이름), --by: 위 띠 오른쪽(만든 사람 표시, 없으면 비움)
- --foot: 아래 띠 왼쪽(학년·과목과 짧은 한 줄)
- --merge-title: 촘촘 세 단으로 여러 쪽을 한 쪽에 합칠 때 쓸 큰 제목(단원 이름). 없으면 쪽 제목을 쉼표로 잇습니다.
필기 칸과 코넬 노트는 한 쪽에 절반쯤 들어갑니다. 다 들어가지 않는 쪽은 덩어리(sec) 사이에서 나눠 쪽 수를 늘리고 [알림]으로 알려 줍니다.
촘촘 세 단은 두 단의 두 배쯤 들어갑니다. 두 단용으로 쓴 쪽은 이웃끼리 한 쪽으로 합치고 [알림]으로 알려 줍니다.
만다라트 쪽(<div class="mb"> 묶음 8개)과 가지 지도 쪽(<ul class="tree">)은 내용을 보고 알아보므로 다른 짜임의 쪽과 한 파일에 섞어 써도 됩니다.
검사에 걸리면 [고칠 것]을 알려 주고 0이 아닌 값으로 끝납니다. [살펴볼 것]은 결과는 만들되 확인하라는 뜻입니다.
"""
import argparse
import html
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
TEMPLATE = HERE / 'assets' / 'template.html'
PRESET = HERE / 'assets' / 'preset.json'   # 결과 예시를 보고 받은 스킬에만 있습니다: 옵션을 빼고 돌렸을 때의 모양과 짜임

PALETTE = {'#222', '#222222', '#d64541', '#2f6fd0', '#a0a0a0', '#555', '#555555', '#777', '#777777',
           '#fff', '#ffffff', '#000', '#000000', '#2b6cb0', '#4f8f62', '#6ab187', '#8cc084', '#e0b400',
           '#f1f5fb', '#f6f8fb', '#fff7d6', '#c9c9c9', '#888', '#888888', '#1f2328', '#666', '#666666',
           '#999', '#999999', '#ccc', '#cccccc', '#eee', '#eeeeee', '#f5f5f5', '#ffe99a', '#fde9e8', '#e8f0fc',
           '#f0a500', '#e8a33d', '#111', '#111111', '#b9b9b9', '#ececec'}

# 흑백 인쇄 모양: 그림(svg) 안의 색을 먹과 회색으로 바꿉니다(빨강 → 진한 먹, 파랑 → 회색).
MONO = {'#d64541': '#111', '#2f6fd0': '#6b6b6b', '#2b6cb0': '#6b6b6b', '#4f8f62': '#555', '#6ab187': '#888',
        '#8cc084': '#999', '#e0b400': '#888', '#f0a500': '#888', '#e8a33d': '#888', '#f1f5fb': '#f5f5f5',
        '#f6f8fb': '#f5f5f5', '#fff7d6': '#eee', '#ffe99a': '#ccc', '#fde9e8': '#eee', '#e8f0fc': '#f5f5f5'}

STYLE_NAME = {'hand': '손글씨 노트', 'lined': '줄노트', 'clean': '깔끔한 정리', 'mono': '흑백 인쇄',
              'gungseo': '궁서체', 'serif': '명조', 'round': '둥근 글씨'}
LAYOUT_NAME = {'two': '두 단', 'memo': '필기 칸', 'cornell': '코넬 노트',
               'dense': '촘촘 세 단', 'mandal': '만다라트', 'tree': '가지 지도'}
FLOW = ('two', 'memo', 'cornell', 'dense')   # 소제목 덩어리(sec)가 단을 따라 흐르는 짜임

# 넘침 어림(한 단의 높이, mm). 실제 넘침은 결과 화면이 다시 재고, 넘치면 빨간 테두리로 알립니다.
# 결과 화면은 남는 공간을 글자 크기(최대 14%)와 덩어리 사이 간격으로 채웁니다.
LAYOUT = {
    'hand': {'col_mm': 87.5, 'col_h': 236.0, 'line_mm': 7.0, 'chars': 27, 'h2': 12.0, 'h3': 8.5, 'fig_pad': 9.0},
    'lined': {'col_mm': 87.5, 'col_h': 236.0, 'line_mm': 6.8, 'chars': 28, 'h2': 13.6, 'h3': 6.8, 'fig_pad': 10.0},
    'clean': {'col_mm': 87.5, 'col_h': 238.0, 'line_mm': 6.0, 'chars': 27, 'h2': 11.0, 'h3': 8.0, 'fig_pad': 8.0},
    'mono': {'col_mm': 87.5, 'col_h': 238.0, 'line_mm': 6.0, 'chars': 27, 'h2': 11.0, 'h3': 8.0, 'fig_pad': 8.0},
    'gungseo': {'col_mm': 87.5, 'col_h': 232.0, 'line_mm': 6.3, 'chars': 26, 'h2': 11.5, 'h3': 8.2, 'fig_pad': 8.5},
    'serif': {'col_mm': 87.5, 'col_h': 236.0, 'line_mm': 6.1, 'chars': 27, 'h2': 11.5, 'h3': 8.0, 'fig_pad': 8.0},
    'round': {'col_mm': 87.5, 'col_h': 238.0, 'line_mm': 6.0, 'chars': 26, 'h2': 11.0, 'h3': 8.0, 'fig_pad': 8.0},
}
CORNELL_W = 132.0   # 코넬 노트 정리 칸 너비(mm)
CORNELL_SUM = 30.0  # 아래 한 줄 요약 칸 높이(mm)
DENSE_R = 0.76      # 촘촘 세 단의 글자 크기(두 단의 몇 배인지)
DENSE_W = 54.5      # 촘촘 세 단에서 상자 안 글이 놓이는 너비(mm)
# 가지 지도: 설명 한 줄에 들어가는 글자 수, 한 줄 높이(mm), 잔가지마다 붙는 여백(mm)
TREE = {'hand': (32, 4.65, 1.1), 'lined': (32, 4.65, 1.1), 'clean': (38, 4.2, 1.0), 'mono': (38, 4.2, 1.0),
        'gungseo': (35, 4.45, 1.05), 'serif': (37, 4.3, 1.0), 'round': (37, 4.2, 1.0)}
MB = re.compile(r'<div class="mb"\s+data-t="([^"]*)"\s*>(.*?)</div>', re.S)
CIRC = '①②③④⑤⑥⑦⑧⑨⑩'

SEC = re.compile(r'<section\s+class="page([^"]*)"([^>]*)>(.*?)</section>', re.S)
ATTR = re.compile(r'data-(\w+)="([^"]*)"')
TAG = re.compile(r'<[^>]+>')
HL = re.compile(r'<span class="hl">([^<]+)</span>')
SECDIV = re.compile(r'<div class="sec"([^>]*)>')


def text_len(s):
    return len(html.unescape(TAG.sub('', s)).strip())


def estimate(body, L, col_mm):
    """한 쪽 단 내용의 높이를 mm 로 어림한다."""
    mm = 0.0
    chars = max(8, round(L['chars'] * col_mm / L['col_mm']))
    body = re.sub(r'<!--.*?-->', '', body, flags=re.S)
    body = re.sub(r'<aside class="cue">.*?</aside>', '', body, flags=re.S)
    for m in re.finditer(r'<svg[^>]*viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"', body):
        w, h = float(m.group(1)), float(m.group(2))
        mm += (min(col_mm, 84.0) - 4) * h / w + L['fig_pad']
    body_nosvg = re.sub(r'<svg.*?</svg>', '', body, flags=re.S)
    mm += L['h2'] * len(re.findall(r'<h2', body_nosvg))
    mm += L['h3'] * len(re.findall(r'<h3', body_nosvg))
    mm += L['line_mm'] * 1.05 * len(re.findall(r'<tr', body_nosvg))
    for inner in re.findall(r'<ol class="flow">(.*?)</ol>', body_nosvg, re.S):
        n = text_len(inner) + 3 * len(re.findall(r'<li', inner))
        rows = max(1, -(-n // chars))
        mm += rows * L['line_mm'] * (1.9 if 'data-by' in inner else 1.3) + 4
    for inner in re.findall(r'<ul class="pairs">(.*?)</ul>', body_nosvg, re.S):
        mm += L['line_mm'] * -(-len(re.findall(r'<li', inner)) // 2)
    body_text = re.sub(r'<(ol class="flow"|ul class="pairs")>.*?</(ol|ul)>', '', body_nosvg, flags=re.S)
    mm += L['line_mm'] * 0.85 * len(re.findall(r'<p class="cap">', body_text))   # 그림 설명은 작은 글자 한 줄
    body_text = re.sub(r'<p class="cap">.*?</p>', '', body_text, flags=re.S)
    # 문단과 목록 항목: 닫는 태그까지를 한 덩어리로 보고, <br> 로 나뉜 줄은 따로 센다
    for inner in re.findall(r'<(?:p|li)\b[^>]*>(.*?)</(?:p|li)>', body_text, re.S):
        for line in re.split(r'<br\s*/?>', inner):
            n = text_len(line)
            if n:
                mm += L['line_mm'] * max(1, -(-n // chars))
    return mm


def blank_width(t):
    """빈칸 너비(전각 공백 개수). 한글·한자는 1, 그 밖의 글자는 0.55 로 셉니다."""
    w = sum(1.0 if ord(ch) > 0x2E7F else 0.55 for ch in html.unescape(t).strip())
    return max(3, math.ceil(w * 1.15 + 0.5))


def wrap_jamo(body):
    """홑낱자(ㄱ, ㅏ …)는 글꼴에서 작게 나오므로 글 안에서는 span, 그림 안에서는 tspan 으로 감싸 키운다.
    글 안의 낱말[발음] 은 줄 끝에서 갈라지지 않게 묶는다."""
    out, in_svg = [], False
    for part in re.split(r'(<[^>]+>)', body):
        if part.startswith('<'):
            if part.startswith('<svg'):
                in_svg = True
            elif part.startswith('</svg'):
                in_svg = False
            out.append(part)
        else:
            tag = 'tspan' if in_svg else 'span'
            if not in_svg:  # 낱말[발음] 은 줄 끝에서 갈라지지 않게 묶는다
                part = re.sub(r'((?:[가-힣]{1,2} )?[가-힣]{1,8}\[[^\]\[<>]{1,14}\])', r'<span class="nb">\1</span>', part)
                # 형태소를 나눈 표기(살- + -는)도 붙임표에서 갈라지지 않게 묶는다
                part = re.sub(r'([^\s<>]*-(?: \+ -[^\s<>]*)+)', r'<span class="nb">\1</span>', part)
            out.append(re.sub(r'(<[^>]+>)|([\u3131-\u318E]+)',
                              lambda m: m.group(1) or f'<{tag} class="ja">{m.group(2)}</{tag}>', part))
    return ''.join(out)


def add_cues(body, look, i):
    """코넬 노트: 덩어리마다 data-cue(질문·핵심어, | 로 구분)를 왼쪽 질문 칸으로 옮긴다."""
    parts = SECDIV.split(body)
    out = [parts[0]]
    for k in range(1, len(parts), 2):
        attrs, rest = parts[k], parts[k + 1]
        m = re.search(r'data-cue="([^"]*)"', attrs)
        if m and m.group(1).strip():
            cues = [c.strip() for c in m.group(1).split('|') if c.strip()]
        else:
            h2 = re.search(r'<h2[^>]*>(.*?)</h2>', rest, re.S)
            name = re.sub(r'^\s*\d+\.\s*', '', TAG.sub('', h2.group(1))).strip() if h2 else ''
            cues = [name] if name else []
            look.append(f'{i}쪽: data-cue 가 없는 덩어리가 있습니다 → 소제목을 질문 칸에 대신 넣었습니다. 「~은 무엇인가?」 같은 질문 한두 개를 data-cue 에 씁니다.')
        aside = '<aside class="cue">' + ''.join(f'<p>{c}</p>' for c in cues) + '</aside>' if cues else ''
        out.append(f'<div class="sec"{attrs}>{aside}{rest}')
    return ''.join(out)


def page_cap(layout, L):
    """(단 너비 mm, 한 쪽에 들어가는 높이 mm)"""
    if layout == 'cornell':
        return CORNELL_W, L['col_h'] - CORNELL_SUM
    if layout == 'memo':
        return L['col_mm'], L['col_h']
    if layout == 'dense':
        return DENSE_W, L['col_h'] * 3
    return L['col_mm'], L['col_h'] * 2


def dense_L(L):
    """촘촘 세 단의 어림 값: 글자와 여백이 DENSE_R 배로 줄어든다."""
    d = {k: (v * DENSE_R if k in ('line_mm', 'h2', 'h3', 'fig_pad') else v) for k, v in L.items()}
    d['chars'] = L['chars'] / DENSE_R
    return d


def build_mandal(body, title, at, must, look, i):
    """만다라트: 소주제 묶음(div.mb) 8개를 3×3 안의 3×3 칸으로 놓는다. 가운데 묶음에는 단원 이름과 소주제 이름이 놓인다."""
    blocks = MB.findall(body)
    if not blocks:
        must.append(f'{i}쪽: 만다라트 짜임에는 <div class="mb" data-t="소주제"> 묶음 8개가 있어야 합니다.')
        return ''
    if len(blocks) != 8:
        must.append(f'{i}쪽: 소주제 묶음(div.mb)이 {len(blocks)}개입니다. 꼭 8개로 나눕니다.')
    pos = [0, 1, 2, 3, 5, 6, 7, 8]
    grid, core = [''] * 9, ['<div></div>'] * 9
    core[4] = f'<div class="mt"><span>{html.unescape(at.get("center", "")).strip() or title}</span></div>'
    for n, (t, inner) in enumerate(blocks[:8]):
        cells = re.findall(r'<p([^>]*)>(.*?)</p>', inner, re.S)
        if len(cells) > 8:
            must.append(f'{i}쪽: 소주제 「{t}」의 칸이 {len(cells)}개입니다. 한 소주제에 8칸까지입니다.')
        for _, c in cells:
            if text_len(c) > 36 and 'class="bl"' not in c:
                look.append(f'{i}쪽: 「{t}」의 칸 「{TAG.sub("", c)[:14]}」이 깁니다({text_len(c)}자). 한 칸은 낱말과 30자 안쪽 풀이가 알맞습니다.')
        sub = ['<div class="me"></div>'] * 9
        sub[4] = f'<div class="mt"><span><i>{CIRC[n]}</i>{t}</span></div>'
        for p, (attr, c) in zip(pos, cells[:8]):
            cls = re.search(r'class="([^"]*)"', attr)
            c = c.strip()
            head = re.match(r'(<b>.*?</b>)(.*)$', c, re.S)   # 낱말(<b>)과 풀이를 따로 놓는다
            c = (head.group(1) + (f'<span>{head.group(2).strip()}</span>' if head.group(2).strip() else '')) if head else f'<span>{c}</span>'
            sub[p] = f'<div{" class=" + chr(34) + cls.group(1) + chr(34) if cls else ""}>{c}</div>'
        grid[pos[n]] = '<div class="mg">' + ''.join(sub) + '</div>'
        core[pos[n]] = f'<div><span><i>{CIRC[n]}</i>{t}</span></div>'
    grid[4] = '<div class="mg core">' + ''.join(core) + '</div>'
    return '  <div class="mandal">\n' + '\n'.join(g for g in grid if g) + '\n  </div>\n'


def build_tree(body, title, at, must, look, i, style):
    """가지 지도: <ul class="tree"> 안의 겹친 목록을 왼쪽 단원에서 오른쪽으로 뻗는 가지로 놓는다."""
    m = re.search(r'<ul class="tree"\s*>(.*)</ul>', body, re.S)
    if not m:
        must.append(f'{i}쪽: 가지 지도 짜임에는 <ul class="tree"> 목록이 있어야 합니다.')
        return ''
    inner = m.group(1)
    n1 = len(re.findall(r'<li', re.sub(r'<ul>.*?</ul>', '', inner, flags=re.S)))
    if not 3 <= n1 <= 8:
        look.append(f'{i}쪽: 큰 가지가 {n1}개입니다. 4~7개가 알맞습니다.')
    chars, line_mm, pad = TREE[style]
    leaves = re.findall(r'<li[^>]*>((?:(?!<ul|<li).)*?)</li>', inner, re.S)
    mm = 0.0
    for lf in leaves:
        label = re.search(r'<b>(.*?)</b>', lf, re.S)
        n = text_len(lf) - (text_len(label.group(1)) if label else 0)
        mm += line_mm * max(1, -(-n // chars)) + pad
    cap = LAYOUT[style]['col_h']
    if mm > cap * 1.2:
        must.append(f'{i}쪽: 가지가 넘칠 것 같습니다(어림 {mm:.0f}mm / 쪽 {cap:.0f}mm). 설명을 줄이거나 가지를 두 쪽으로 나눕니다.')
    elif mm < cap * 0.6:
        look.append(f'{i}쪽: 가지가 성깁니다(어림 {mm:.0f}mm / {cap:.0f}mm). 잔가지와 설명을 더 채울 수 있습니다.')
    k = 0

    def num(mm_):
        nonlocal k
        k += 1
        return f'{mm_.group(1)}<b><i>{k:02d}</i>'
    # 큰 가지 이름 앞에 번호를 붙인다(색만으로 가르지 않게)
    depth, out, pos = 0, [], 0
    for t in re.finditer(r'<ul>|</ul>|(<li[^>]*>\s*)<b>', inner):
        out.append(inner[pos:t.start()])
        tok = t.group(0)
        if tok == '<ul>':
            depth += 1
        elif tok == '</ul>':
            depth -= 1
        elif depth == 0:
            tok = num(t)
        out.append(tok)
        pos = t.end()
    out.append(inner[pos:])
    root = html.unescape(at.get('root', '')).strip() or title
    return f'  <div class="tree"><div class="rt">{root}</div>\n<ul>{"".join(out)}</ul>\n  </div>\n'


def page_kind(body):
    """쪽 내용이 만다라트용인지 가지 지도용인지 알아본다(아니면 빈 글)."""
    if re.search(r'<ul class="tree"', body):
        return 'tree'
    if re.search(r'<div class="mb"', body):
        return 'mandal'
    return ''


def merged_title(titles):
    """합친 쪽의 큰 제목: 앞 낱말이 같으면 그 부분만, 아니면 쉼표로 잇는다."""
    words = [t.split() for t in titles]
    common = []
    for ws in zip(*words):
        if len(set(ws)) != 1:
            break
        common.append(ws[0])
    if common and len(' '.join(common)) >= 3:
        return ' '.join(common)
    return ', '.join(titles)


def merge_pages(secs, L, notes, whole=''):
    """촘촘 세 단: 두 단용으로 쓴 쪽을 이웃끼리 한 쪽에 들어가는 만큼 합친다."""
    col_mm, cap = page_cap('dense', L)
    dl = dense_L(L)
    out, cur, tot = [], None, 0

    def flush():
        nonlocal cur
        if not cur:
            return
        if len(cur['titles']) > 1:
            kws = []
            for kw in cur['kws']:
                for w in [x.strip() for x in kw.split('·') if x.strip()][:2]:
                    if w not in kws:
                        kws.append(w)
            title = whole or merged_title(cur['titles'])
            attrs = re.sub(r'\s*data-(title|kw)="[^"]*"', '', cur['attrs'])
            attrs = f' data-title="{title}" data-kw="{" · ".join(kws[:4])}"' + attrs
            notes.append(f'{cur["first"]}~{cur["first"] + len(cur["titles"]) - 1}번째 쪽을 촘촘 세 단 한 쪽으로 합쳤습니다(「{title}」).')
            out.append((cur['cls'], attrs, cur['body']))
        else:
            out.append((cur['cls'], cur['attrs'], cur['body']))
        cur = None

    for i, (cls, attrs, body) in enumerate(secs, 1):
        if 'final' in cls or page_kind(body):
            flush(); out.append((cls, attrs, body)); continue
        at = dict(ATTR.findall(attrs))
        e = estimate(body, dl, col_mm)
        tot += e
        n2 = len(re.findall(r'<h2', body))
        if cur and cur["est"] + e <= cap * 1.12 and cur['n2'] + n2 <= 10:
            cur['titles'].append(at.get('title', '').strip()); cur['kws'].append(at.get('kw', ''))
            cur['body'] += '\n' + body; cur['est'] += e; cur['n2'] += n2
        else:
            flush()
            cur = dict(cls=cls, attrs=attrs, body=body, est=e, n2=n2, first=i,
                       titles=[at.get('title', '').strip()], kws=[at.get('kw', '')])
    flush()
    plain = [o for o in out if 'final' not in o[0] and not page_kind(o[2])]
    if len(plain) > 1:
        notes.append(f'촘촘 세 단 한 쪽에 다 들어가지 않아 {len(plain)}쪽이 되었습니다(어림 {tot:.0f}mm / 한 쪽 {cap:.0f}mm). '
                     f'한 쪽에 담으려면 소제목을 10개 안쪽으로 하고 내용을 {max(10, round((1 - cap * 1.1 / tot) * 10) * 10) if tot > cap * 1.12 else 10}%쯤 줄입니다.')
    return out


def split_pages(secs, layout, L, notes):
    """필기 칸·코넬 노트: 한 쪽에 다 들어가지 않는 쪽을 덩어리(sec) 사이에서 여러 쪽으로 나눈다."""
    out = []
    for i, (cls, attrs, body) in enumerate(secs, 1):
        if 'final' in cls and layout == 'cornell':
            out.append((cls, attrs, body)); continue
        col_mm, cap = page_cap(layout, L)
        chunks = re.split(r'(?=<div class="sec")', body)
        pre, parts = chunks[0], chunks[1:]
        if len(parts) < 2 or estimate(body, L, col_mm) <= cap * 1.15:
            out.append((cls, attrs, body)); continue
        pages, cur, cur_mm = [], [], 0.0
        for p in parts:
            e = estimate(p, L, col_mm) + L['line_mm']
            if cur and cur_mm + e > cap * 1.15:
                pages.append(cur); cur, cur_mm = [], 0.0
            cur.append(p); cur_mm += e
        pages.append(cur)
        if len(pages) == 1:
            out.append((cls, attrs, body)); continue
        notes.append(f'{i}번째 쪽(「{dict(ATTR.findall(attrs)).get("title", "")}」)은 이 짜임에 다 들어가지 않아 {len(pages)}쪽으로 나눴습니다.')
        for k, pg in enumerate(pages):
            out.append((cls, attrs, (pre if k == 0 else '') + ''.join(pg)))
    return out


def preset():
    try:
        d = json.loads(PRESET.read_text('utf-8'))
    except (OSError, ValueError):
        return {}
    return d if isinstance(d, dict) else {}


def main():
    pre = preset()
    pick = lambda key, ok, base: pre.get(key) if pre.get(key) in ok else base
    ap = argparse.ArgumentParser()
    ap.add_argument('pages')
    ap.add_argument('--style', choices=list(LAYOUT), default=pick('style', LAYOUT, 'hand'))
    ap.add_argument('--layout', choices=list(LAYOUT_NAME), default=pick('layout', LAYOUT_NAME, 'two'))
    ap.add_argument('--pad', choices=['blank', 'lines', 'dots'], default=pick('pad', ('blank', 'lines', 'dots'), 'blank'))
    ap.add_argument('--blank', action='store_true')
    ap.add_argument('--unit', default='')
    ap.add_argument('--by', default='')
    ap.add_argument('--foot', default='')
    ap.add_argument('--merge-title', dest='merge_title', default='', help='촘촘 세 단으로 쪽을 합칠 때 쓸 큰 제목(단원 이름)')
    ap.add_argument('--title', default='')
    ap.add_argument('--out', default='')
    a = ap.parse_args()

    src = Path(a.pages).read_text('utf-8')
    secs = SEC.findall(src)
    must, look = [], []
    if not secs:
        sys.exit('[고칠 것] <section class="page" data-title="…"> 쪽이 하나도 없습니다.')
    L = LAYOUT[a.style]
    notes = []
    if a.layout in ('memo', 'cornell'):
        secs = split_pages(secs, a.layout, L, notes)
    elif a.layout == 'dense':
        secs = merge_pages(secs, L, notes, html.escape(a.merge_title))
    total = len(secs)
    out_pages = []
    kinds = []    # 쪽마다 실제로 쓴 짜임
    small_fig = False
    answers = []  # (쪽 번호, 큰 제목, [(번호, 답)])
    blank_no = 0

    def band(i, label=None):
        no = label or f'{i:02d}'
        return f'  <div class="band"><span>{html.escape(a.unit)}</span><span>{html.escape(a.by)}{" / " if a.by else ""}{no}</span></div>\n'

    for i, (cls, attrs, body) in enumerate(secs, 1):
        at = dict(ATTR.findall(attrs))
        title = at.get('title', '').strip()
        final = 'final' in cls
        kind = page_kind(body)
        if kind:                      # 만다라트 묶음이나 가지 목록으로 쓴 쪽은 --layout 과 상관없이 그 짜임으로
            layout = kind
        elif final and a.layout in ('cornell', 'mandal', 'tree'):
            layout = 'two'
        elif a.layout == 'mandal':
            must.append(f'{i}쪽: 만다라트 짜임인데 소주제 묶음이 없습니다. <div class="mb" data-t="소주제"> 묶음 8개로 씁니다(references/parts.md).')
            layout = 'two'
        elif a.layout == 'tree':
            must.append(f'{i}쪽: 가지 지도 짜임인데 가지 목록이 없습니다. <ul class="tree"> 목록으로 씁니다(references/parts.md).')
            layout = 'two'
        else:
            layout = a.layout
        kinds.append(layout)
        if not title:
            must.append(f'{i}쪽: data-title(큰 제목)이 없습니다.')
        if re.search(r'<img|data:image|<canvas|<image\b', body, re.I):
            must.append(f'{i}쪽: 그림 파일·이미지가 들어 있습니다. 그림은 <svg> 안에 선·도형·글자로 직접 그립니다.')
        for m in re.finditer(r'<svg(?![^>]*viewBox)[^>]*>', body):
            must.append(f'{i}쪽: viewBox 가 없는 <svg> 가 있습니다 → viewBox="0 0 가로 세로" 를 넣습니다.')
        if re.search(r'이하\s*생략|중략|\.\.\.|…', TAG.sub('', body)):
            must.append(f'{i}쪽: 생략 표시(…, 이하 생략)가 있습니다. 내용을 다 씁니다.')
        if re.search(r'<(header|footer)\b|class="(band|head|foot|row|pad|sum|cue|mandal|mg|rt)"', body):
            must.append(f'{i}쪽: 위·아래 띠, 큰 제목, 필기 칸, 질문 칸, 요약 칸은 스크립트가 넣습니다. section 안에는 단 내용만 씁니다.')
        for c in set(x.lower() for x in re.findall(r'#[0-9a-fA-F]{3,6}\b', body)):
            if c not in PALETTE:
                look.append(f'{i}쪽: 색 약속 밖의 색 {c} → 먹·빨강·파랑·회색 안에서 고릅니다.')
        n2 = len(re.findall(r'<h2', body))
        if layout == 'dense':
            if not final and not 4 <= n2 <= 10:
                look.append(f'{i}쪽: 소제목(h2)이 {n2}개입니다. 촘촘 세 단은 한 쪽에 5~9개가 알맞습니다.')
            if re.search(r'<svg[^>]*viewBox="\s*[-\d.]+\s+[-\d.]+\s+(2[5-9]\d|[3-9]\d\d)', body):
                small_fig = True
        elif layout in FLOW and not final and not 1 <= n2 <= 4:
            look.append(f'{i}쪽: 소제목(h2)이 {n2}개입니다. 한 쪽에 1~4개가 알맞습니다.')
        if 'colbreak' in body:
            look.append(f'{i}쪽: colbreak 는 쓰지 않습니다. 내용은 왼쪽 단을 채우고 저절로 오른쪽 단으로 넘어갑니다(무시하고 만듭니다).')

        col_mm, cap = page_cap(layout, L)
        est = estimate(body, dense_L(L) if layout == 'dense' else L, col_mm) if layout in FLOW else cap * 0.8
        if est > cap * 1.22:
            must.append(f'{i}쪽: 내용이 넘칠 것 같습니다(어림 {est:.0f}mm / 쪽 {cap:.0f}mm). 문장을 줄이거나 그림 세로를 줄입니다.')
        elif est > cap * 1.0:
            look.append(f'{i}쪽: 꽉 찹니다(어림 {est:.0f}mm / {cap:.0f}mm). 결과 화면이 글자를 조금 줄여 맞추고, 그래도 넘치면 빨간 테두리를 띄웁니다.')
        elif est < cap * 0.55:
            look.append(f'{i}쪽: 절반쯤 비었습니다(어림 {est:.0f}mm / {cap:.0f}mm). 결과 화면이 글자와 간격을 늘려 채우지만 많이 비면 성겨 보입니다. 자료 안의 개념을 비교 표나 그림으로 더 풀 수 있으면 풀고, 자료가 적으면 그대로 둡니다(자료 밖 내용으로 채우지 않음).')

        if a.blank:
            got = []

            def to_blank(m):
                nonlocal blank_no
                blank_no += 1
                got.append((blank_no, m.group(1).strip()))
                return f'<span class="bl"><i>{blank_no}</i>' + '&emsp;' * blank_width(m.group(1)) + '</span>'

            body = HL.sub(to_blank, body)
            if re.search(r'<span class="hl">', body):
                look.append(f'{i}쪽: 형광펜 낱말(hl) 안에 다른 태그가 있어 빈칸으로 바꾸지 못한 곳이 있습니다. hl 안에는 글자만 씁니다.')
            if got:
                answers.append((i, title, got))

        if a.style == 'mono':
            body = re.sub(r'<svg.*?</svg>', lambda m: re.sub(
                r'#[0-9a-fA-F]{6}\b', lambda c: MONO.get(c.group(0).lower(), c.group(0)), m.group(0)), body, flags=re.S)
        if layout == 'cornell':
            body = add_cues(body, look, i)
        body = wrap_jamo(body)
        body = re.sub(r'<h2([^>]*)>(?!\s*<span)(.*?)</h2>', r'<h2\1><span>\2</span></h2>', body, flags=re.S)
        kw = at.get('kw', '').strip()
        if layout == 'mandal':
            inner = build_mandal(body, title, at, must, look, i)
        elif layout == 'tree':
            inner = build_tree(body, title, at, must, look, i, a.style)
        elif layout == 'dense':
            inner = f'  <div class="cols dense">\n{body.strip()}\n  </div>\n'
        elif layout == 'memo':
            inner = (f'  <div class="row"><div class="cols">\n{body.strip()}\n  </div>'
                     f'<div class="pad{"" if a.pad == "blank" else " " + a.pad}"></div></div>\n')
        elif layout == 'cornell':
            s = at.get('sum', '').strip()
            inner = (f'  <div class="cols cornell">\n{body.strip()}\n  </div>\n'
                     f'  <div class="sum{" filled" if s else ""}"><b>한 줄 요약</b>{s}</div>\n')
        else:
            inner = f'  <div class="cols">\n{body.strip()}\n  </div>\n'
        out_pages.append(
            f'<section class="page{html.escape(cls)}" data-no="{i}">\n' + band(i)
            + f'  <div class="head"><h1>{title}</h1><small>{kw}</small></div>\n' + inner
            + f'  <div class="foot"><span>{html.escape(a.foot)}</span><span>{i} / {total}</span></div>\n'
            '</section>'
        )

    if a.blank:
        if not answers:
            look.append('빈칸으로 바꿀 형광펜 낱말(class="hl")이 하나도 없습니다. 외워야 할 낱말에 hl 을 붙입니다.')
        else:
            body = ''
            for i, title, got in answers:
                items = ''.join(f'<li><i>{n}</i>{t}</li>' for n, t in got)
                body += f'<div class="sec"><h2><span>{i}쪽 · {title}</span></h2><ol class="ans">{items}</ol></div>\n'
            body = wrap_jamo(body)
            out_pages.append(
                '<section class="page answers">\n' + band(0, '정답')
                + f'  <div class="head"><h1>빈칸 정답</h1><small>선생님용 · 빈칸 {blank_no}개</small></div>\n'
                + f'  <div class="cols">\n{body}  </div>\n'
                + f'  <div class="foot"><span>{html.escape(a.foot)}</span><span>정답</span></div>\n'
                '</section>'
            )

    doc = TEMPLATE.read_text('utf-8')
    title = a.title or (a.unit + ' 단권화' if a.unit else '단권화')
    body_cls = a.style + (' blank' if a.blank else '')
    # 이 모양이 쓰지 않는 글꼴 줄은 뺀다(data-for 가 없는 줄은 모든 모양이 쓴다)
    doc = re.sub(r'<link rel="stylesheet" data-for="([^"]*)"[^>]*>\n?',
                 lambda m: m.group(0) if a.style in m.group(1).split() else '', doc)
    doc = doc.replace('{{TITLE}}', html.escape(title)).replace('{{STYLE}}', body_cls).replace('{{PAGES}}', '\n\n'.join(out_pages))
    out = Path(a.out or Path(a.pages).with_name('단권화.html'))
    body_kinds = [k for k, (cls, _, _) in zip(kinds, secs) if 'final' not in cls] or kinds
    main_kind = body_kinds[0] if len(set(body_kinds)) == 1 else a.layout   # 모든 쪽이 같은 짜임이면 그 이름으로 알린다
    desc = f'쪽 {total}개 · 모양 {STYLE_NAME[a.style]} · 짜임 {LAYOUT_NAME[main_kind]}'
    other = [f'{n}쪽은 {LAYOUT_NAME[k]}' for n, k in enumerate(kinds, 1) if k != main_kind and k in ('mandal', 'tree')]
    if other:
        desc += ' (' + ', '.join(other) + ')'
    if small_fig:
        look.append('촘촘 세 단은 단이 좁아 가로 300으로 그린 그림이 0.6배쯤으로 줄어듭니다. 결과 화면이 이름표를 겹치지 않는 만큼 키우지만, 이 짜임에 맞춰 새로 그릴 때는 viewBox 가로를 200으로 잡고 이름표를 줄입니다.')
    if a.layout == 'memo' and a.pad != 'blank':
        desc += ' (필기 칸에 ' + {'lines': '줄', 'dots': '점 모눈'}[a.pad] + ')'
    if a.blank:
        desc += f' · 빈칸 {blank_no}개 + 정답 쪽'
    print(desc)
    for m in notes:
        print('[알림]', m)
    for m in must:
        print('[고칠 것]', m)
    for m in look:
        print('[살펴볼 것]', m)
    if must:
        sys.exit(1)
    out.write_text(doc, 'utf-8')
    print('만듦:', out)


if __name__ == '__main__':
    main()
