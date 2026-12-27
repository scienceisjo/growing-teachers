"""쪽 내용 파일(pages.html) → 단권화 HTML 한 파일.

    python scripts/build.py pages.html --style hand --unit "VII. 전기와 자기" --foot "중2 과학" --out 단권화_전기의발생.html

- pages.html 에는 <section class="page" data-title="큰 제목" data-kw="키워드 · 키워드"> … </section> 를 쪽마다 하나씩 씁니다.
  section 안에는 단 내용만 씁니다(위 띠, 큰 제목, 아래 띠, 쪽 번호는 이 스크립트가 넣습니다).
- --style  모양: hand(손글씨 노트) · lined(줄노트) · clean(깔끔한 정리) · mono(흑백 인쇄)
           gungseo(궁서체) · serif(명조) · round(둥근 글씨) · exam(시험 요약본: 검정 글씨와 연두 형광 줄, 번호 딱지, 단계 줄)
- --layout 짜임: two(두 단, 기본) · one(한 단: 쪽 너비를 한 단으로 넓게, 그림은 나란히 칸 <div class="duo"> 로 옆에) · memo(필기 칸: 왼쪽 단에만 정리, 오른쪽은 학생이 쓰는 칸) · cornell(코넬 노트: 왼쪽 질문 칸 + 정리 + 아래 한 줄 요약)
           한 장 짜임: dense(촘촘 세 단) · mandal(만다라트) · tree(가지 지도)
           작은 책 짜임: handy(핸디북: A4 가로 한 장에 A5 두 쪽) · mini(미니북: A4 한 장을 접어 만드는 8쪽 책, 쪽 크기 74×105mm)
- --pad    필기 칸 채움(memo 일 때): blank(빈칸, 기본) · lines(줄) · dots(점 모눈)
           옵션을 빼면 hand · two 입니다(assets/preset.json 이 있으면 거기 적힌 모양과 짜임, 빈칸 모드로 열기).
           모양이 exam 이고 짜임 말이 없으면 one 입니다.
- --blank  빈칸 모드로 열리는 파일: 결과 화면이 형광펜 낱말(class="hl")을 번호 붙은 빈칸으로 바꾸고 마지막에 정답 쪽을 붙입니다.
           결과 화면 위의 [정리본] [빈칸] [백지 인출] 단추로 언제든 바꿀 수 있으니, 이 옵션은 처음 열리는 모드만 정합니다.
- --pick   둘 중 고르기로 열리는 파일: 헷갈리는 짝을 적은 형광펜 낱말(<span class="hl" data-x="짝">낱말</span>)이 「번호( 낱말 / 짝 )」이 됩니다.
           짝이 없는 형광펜 낱말은 빈칸으로 나옵니다. 짝이 하나라도 있으면 결과 화면에 [둘 중 고르기] 단추가 생깁니다.
- --unit: 위 띠 왼쪽(대단원 이름), --by: 위 띠 오른쪽(만든 사람 표시, 없으면 비움)
- --foot: 아래 띠 왼쪽(학년·과목과 짧은 한 줄)
- --no-credit: 첫 쪽과 마지막 쪽 아래 띠의 「스킬 출처 scienceisjo」 줄을 넣지 않습니다(선생님이 빼 달라고 할 때만).
- --merge-title: 촘촘 세 단으로 여러 쪽을 한 쪽에 합칠 때 쓸 큰 제목(단원 이름). 없으면 쪽 제목을 쉼표로 잇습니다.
- --cover-title: 핸디북·미니북 표지에 쓸 제목(단원 이름). 없으면 --merge-title, 그것도 없으면 쪽 제목을 쉼표로 잇습니다.
- --no-cover: 핸디북·미니북에 표지를 넣지 않습니다(말이 없으면 첫 쪽이 표지입니다).
필기 칸과 코넬 노트는 한 쪽에 절반쯤 들어갑니다. 다 들어가지 않는 쪽은 덩어리(sec) 사이에서 나눠 쪽 수를 늘리고 [알림]으로 알려 줍니다.
한 단은 그림과 표를 나란히 칸에 넣으면 두 단만큼 들어가고, 그림을 한 줄에 하나씩 두면 두 단의 3분의 2쯤 들어갑니다. 넘치는 쪽은 같은 방법으로 나눕니다.
촘촘 세 단은 두 단의 두 배쯤 들어갑니다. 두 단용으로 쓴 쪽은 이웃끼리 한 쪽으로 합치고 [알림]으로 알려 줍니다.
핸디북은 한 쪽에 두 단의 절반쯤 들어갑니다. 두 단용으로 쓴 쪽은 덩어리(sec) 사이에서 나눠 A5 쪽으로 놓습니다.
미니북은 표지 + 내용 7쪽이 한 권(A4 한 장)입니다. 쪽마다 덩어리 하나(글 8~10줄)로 따로 씁니다. 인쇄하면 접는 순서로 놓이고 윗줄이 뒤집힙니다.
만다라트 쪽(<div class="mb"> 묶음 8개)과 가지 지도 쪽(<ul class="tree">)은 내용을 보고 알아보므로 다른 짜임의 쪽과 한 파일에 섞어 써도 됩니다.
사진, 지도처럼 그릴 수 없는 그림은 그림 자리(<div class="fig pic">)로 비워 두면 결과 화면에서 칸을 눌러 그림 파일을 넣을 수 있습니다.
검사에 걸리면 [고칠 것]을 알려 주고 0이 아닌 값으로 끝납니다. [살펴볼 것]은 결과는 만들되 확인하라는 뜻입니다.
"""
import argparse
import html
import json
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
              'gungseo': '궁서체', 'serif': '명조', 'round': '둥근 글씨', 'exam': '시험 요약본'}
LAYOUT_NAME = {'two': '두 단', 'one': '한 단', 'memo': '필기 칸', 'cornell': '코넬 노트',
               'dense': '촘촘 세 단', 'mandal': '만다라트', 'tree': '가지 지도',
               'handy': '핸디북', 'mini': '미니북'}
FLOW = ('two', 'one', 'memo', 'cornell', 'dense', 'handy', 'mini')   # 소제목 덩어리(sec)가 단을 따라 흐르는 짜임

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
    # 시험 요약본: steps = 단계 흐름이 번호 동그라미가 이어진 단계 줄로 놓인다
    #              one_r = 한 단 짜임에서 글자 크기가 두 단의 몇 배인지(이 모양만 한 단에서 글자를 조금 줄인다)
    'exam': {'col_mm': 86.5, 'col_h': 250.0, 'line_mm': 5.55, 'chars': 28, 'h2': 10.5, 'h3': 7.2, 'fig_pad': 7.5, 'steps': True, 'one_r': 0.95},
}
ONE_GAP = 9.0       # 한 단 짜임의 단 너비 = 두 단의 단 너비 × 2 + 단 사이(mm)
DUO_GAP = 7.0       # 나란히 칸의 두 칸 사이(mm)
CORNELL_W = 132.0   # 코넬 노트 정리 칸 너비(mm)
CORNELL_SUM = 30.0  # 아래 한 줄 요약 칸 높이(mm)
DENSE_R = 0.76      # 촘촘 세 단의 글자 크기(두 단의 몇 배인지)
DENSE_W = 54.5      # 촘촘 세 단에서 상자 안 글이 놓이는 너비(mm)
# 작은 책 짜임: A4 가로 한 장에 여러 쪽을 앉힌다.
#   r = 글자 크기(두 단의 몇 배), v = 줄 높이와 여백이 글자보다 더 줄어드는 만큼, col = 글이 놓이는 너비(mm),
#   cut = 두 단의 한 단 높이에서 줄어드는 만큼(mm),
#   per = A4 한 장에 놓이는 쪽 수, h2 = 한 쪽에 알맞은 소제목 수(가장 많을 때), cls = 단에 붙는 class
BOOK = {
    'handy': {'r': 0.92, 'v': 1.0, 'col': 128.5, 'cut': 68.0, 'per': 2, 'h2': 3, 'cls': 'a5'},
    'mini': {'r': 0.85, 'v': 0.9, 'col': 63.2, 'cut': 152.0, 'per': 8, 'h2': 2, 'cls': 'a7'},
}
# 자르는 선과 접는 선(A4 가로 297×210mm 위에 그린다). 미니북은 가운데 두 칸 사이만 자른다.
GUIDE = {
    'handy': '<svg class="guide" viewBox="0 0 297 210" aria-hidden="true"><path class="cut" d="M148.5 0V210"/></svg>',
    'mini': ('<svg class="guide" viewBox="0 0 297 210" aria-hidden="true">'
             '<path class="fold" d="M74.25 0V210M148.5 0V210M222.75 0V210M0 105H74.25M222.75 105H297"/>'
             '<path class="cut" d="M74.25 105H222.75"/>'
             '<text x="111.4" y="103.9">자르는 선</text><text x="185.6" y="103.9">자르는 선</text></svg>'),
}
# 가지 지도: 설명 한 줄에 들어가는 글자 수, 한 줄 높이(mm), 잔가지마다 붙는 여백(mm)
TREE = {'hand': (32, 4.65, 1.1), 'lined': (32, 4.65, 1.1), 'clean': (38, 4.2, 1.0), 'mono': (38, 4.2, 1.0),
        'gungseo': (35, 4.45, 1.05), 'serif': (37, 4.3, 1.0), 'round': (37, 4.2, 1.0), 'exam': (38, 4.2, 1.0)}
MB = re.compile(r'<div class="mb"\s+data-t="([^"]*)"\s*>(.*?)</div>', re.S)
CIRC = '①②③④⑤⑥⑦⑧⑨⑩'

# 첫 쪽과 마지막 쪽의 아래 띠 오른쪽 끝에 작게 넣는 스킬 출처 줄(자리와 크기는 틀의 CSS가 정한다). 기본으로 넣고, --no-credit 을 주면 뺀다
CREDIT = '<a class="skill-src" href="https://scienceisjo.github.io/growing-teachers/summary-note/" target="_blank" rel="noopener">스킬 출처 scienceisjo</a>'

SEC = re.compile(r'<section\s+class="page([^"]*)"([^>]*)>(.*?)</section>', re.S)
ATTR = re.compile(r'data-(\w+)="([^"]*)"')
TAG = re.compile(r'<[^>]+>')
SECDIV = re.compile(r'<div class="sec"([^>]*)>')
# 그림 자리: 사진처럼 그릴 수 없는 그림을 결과 화면에서 넣는 칸. (class 값, 칸 안)
PIC = re.compile(r'<div class="((?=[^"]*\bfig\b)(?=[^"]*\bpic\b)[^"]*)"[^>]*>(.*?)</div>', re.S)
PIC_LINES = {'s': 4, 'l': 9}   # 칸 높이(글 몇 줄): 보통 6, 작게 4, 크게 9
PIC_SRC = re.compile(r'\ssrc="data:image/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+"')
# 형광펜 낱말: (속성, 낱말). 헷갈리는 짝은 data-x 에 적는다(둘 중 고르기)
HL = re.compile(r'<span class="hl"([^>]*)>(.*?)</span>', re.S)
HLX = re.compile(r'data-x="([^"]*)"')
# 낱말 바로 뒤에 붙어 받침을 가리는 조사. 「로」, 「와」 뒤에 다른 조사가 이어져도(로부터, 와는) 본다
JOSA = re.compile(r'(?:</[a-z0-9]+>)*(?:(으로|로|과|와)(?:는|도|만|서|써|부터)?|(이란|란|은|는|이|가|을|를))(?=[\s,.·:;)<]|$)')


def josa_leak(word, pair, tail):
    """둘 중 고르기에서 낱말 뒤 조사가 답을 알려 주면 그 조사를 돌려준다.
    「( 전자 / 원자핵 )가」처럼 받침이 있고 없음이 다른 짝은 한쪽에만 조사가 맞는다."""
    def jong(t):
        c = ord(t[-1]) - 0xAC00 if t else -1
        return c % 28 if 0 <= c <= 11171 else None
    a, b = jong(word), jong(pair)
    m = JOSA.match(tail)
    if a is None or b is None or not m:
        return ''
    p = m.group(1) or m.group(2)
    if p in ('로', '으로'):       # ㄹ 받침은 받침 없는 말처럼 「로」가 붙는다
        same = (a in (0, 8)) == (b in (0, 8))
    else:
        same = (a == 0) == (b == 0)
    return '' if same else p
DUO = re.compile(r'<div class="duo( left| right)?"[^>]*>')


def take_duos(body):
    """나란히 칸(<div class="duo">)을 본문에서 떼어 [(비율 표시, 칸 안 내용)] 과 나머지 본문으로 나눈다."""
    out, rest, pos = [], [], 0
    while True:
        m = DUO.search(body, pos)
        if not m:
            break
        depth, cut = 1, None
        for t in re.finditer(r'<(/?)div\b[^>]*>', body[m.end():]):
            depth += -1 if t.group(1) else 1
            if depth == 0:
                cut = (m.end() + t.start(), m.end() + t.end())
                break
        if cut is None:
            break
        out.append((m.group(1) or '', body[m.end():cut[0]]))
        rest.append(body[pos:m.start()])
        pos = cut[1]
    rest.append(body[pos:])
    return out, ''.join(rest)


def text_len(s):
    return len(html.unescape(TAG.sub('', s)).strip())


def estimate(body, L, col_mm, cells=False, one=False):
    """한 쪽 단 내용의 높이를 mm 로 어림한다. cells=True 이면 표의 칸 안 글이 몇 줄로 접히는지도 센다(작은 책 짜임, 한 단).
    one=True(한 단 짜임)이면 나란히 칸은 두 칸 가운데 높은 쪽만큼만 센다."""
    mm = 0.0
    chars = max(8, round(L['chars'] * col_mm / L['col_mm']))
    body = re.sub(r'<!--.*?-->', '', body, flags=re.S)
    if one:
        duos, body = take_duos(body)
        for kind, inner in duos:
            parts = top_blocks(inner) or [inner]
            share = {' left': (0.6, 0.4), ' right': (0.4, 0.6)}.get(kind, (0.5, 0.5))
            hs = [estimate(p, L, (col_mm - DUO_GAP) * share[k % 2], cells) for k, p in enumerate(parts)]
            mm += sum(max(hs[k:k + 2]) for k in range(0, len(hs), 2)) + L['line_mm'] * 0.5
    body = re.sub(r'<aside class="cue">.*?</aside>', '', body, flags=re.S)
    body = re.sub(r'<img\b[^>]*>', '', body)          # 그림 자리에 담긴 그림(긴 글자열)은 빼고 센다
    for m in PIC.finditer(body):                       # 그림 자리: 칸 높이는 글 몇 줄로 정해져 있다
        c = m.group(1).split()
        mm += L['line_mm'] * next((PIC_LINES[k] for k in PIC_LINES if k in c), 6) + L['fig_pad']
    for m in re.finditer(r'<svg[^>]*viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"', body):
        w, h = float(m.group(1)), float(m.group(2))
        mm += (min(col_mm, 84.0) - 4) * h / w + L['fig_pad']
    body_nosvg = re.sub(r'<svg.*?</svg>', '', body, flags=re.S)
    mm += L['h2'] * len(re.findall(r'<h2', body_nosvg))
    mm += L['h3'] * len(re.findall(r'<h3', body_nosvg))
    if cells:
        for tb in re.findall(r'<table[^>]*>(.*?)</table>', body_nosvg, re.S):
            rows = [re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>', r, re.S) for r in re.findall(r'<tr[^>]*>(.*?)</tr>', tb, re.S)]
            ncol = max((len(r) for r in rows), default=1)
            # 첫 칸은 가장 긴 글만큼(줄을 바꾸지 않음), 나머지 칸은 남은 너비를 똑같이 나눠 쓴다
            first = min(max((text_len(r[0]) for r in rows if r), default=0) + 1.5, chars * 0.4) if ncol > 1 else 0
            rest = max(4.0, (chars - first) / max(1, ncol - 1) - 1) if ncol > 1 else chars
            for r in rows:
                lines = 1
                for k, cell in enumerate(r):
                    w = first if (k == 0 and ncol > 1) else rest
                    lines = max(lines, sum(max(1, -(-text_len(x) // w)) for x in re.split(r'<br\s*/?>', cell) if text_len(x)) or 1)
                mm += L['line_mm'] * (0.92 * lines + 0.3)
    else:
        mm += L['line_mm'] * 1.05 * len(re.findall(r'<tr', body_nosvg))
    for inner in re.findall(r'<ol class="flow">(.*?)</ol>', body_nosvg, re.S):
        if L.get('steps'):      # 단계 줄: 칸마다 번호 동그라미 줄 + 글. 한 줄에 놓이는 칸 수는 단 너비가 정한다
            items = re.findall(r'<li[^>]*>(.*?)</li>', inner, re.S) or ['']
            per = max(1, min(len(items), int(chars / 6.6)))
            w = max(4.0, chars / per - 1.5)
            for k in range(0, len(items), per):
                mm += L['line_mm'] * (1.75 + max(max(1, -(-text_len(x) // w)) for x in items[k:k + per]))
            continue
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
    if layout == 'one':
        return L['col_mm'] * 2 + ONE_GAP, L['col_h']
    if layout == 'dense':
        return DENSE_W, L['col_h'] * 3
    if layout in BOOK:
        return BOOK[layout]['col'], L['col_h'] - BOOK[layout]['cut']
    return L['col_mm'], L['col_h'] * 2


def scaled_L(L, r, tight=1.0):
    """글자와 여백이 r 배로 줄어든 짜임의 어림 값. tight 는 줄 높이와 여백이 글자보다 더 줄어드는 만큼."""
    d = {k: (v * r * tight if k in ('line_mm', 'h2', 'h3', 'fig_pad') else v) for k, v in L.items()}
    d['chars'] = L['chars'] / r
    return d


def dense_L(L):
    """촘촘 세 단의 어림 값: 글자와 여백이 DENSE_R 배로 줄어든다."""
    return scaled_L(L, DENSE_R)


def book_slots(n, layout, cover):
    """작은 책 짜임의 쪽 차례. ('cover', 권) · ('page', 내용 쪽 차례) · ('memo', None) 을 종이에 놓이는 순서로 돌려준다.
    핸디북은 A4 한 장에 두 쪽이라 짝수로 맞추고, 미니북은 한 권이 여덟 쪽(표지 + 내용 일곱 쪽)이다. 남는 쪽은 메모 쪽."""
    per = BOOK[layout]['per']
    if layout == 'mini':
        room = per - (1 if cover else 0)
        books = max(1, -(-n // room))
        slots = []
        for b in range(books):
            part = range(b * room, min(n, (b + 1) * room))
            slots += ([('cover', b)] if cover else []) + [('page', k) for k in part] + [('memo', None)] * (room - len(part))
        return slots, books
    slots = ([('cover', 0)] if cover else []) + [('page', k) for k in range(n)]
    if len(slots) % per:
        slots += [('memo', None)] * (per - len(slots) % per)
    return slots, 1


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
    """필기 칸·코넬 노트·한 단: 한 쪽에 다 들어가지 않는 쪽을 덩어리(sec) 사이에서 여러 쪽으로 나눈다."""
    out = []
    one = layout == 'one'
    eL = scaled_L(L, L['one_r']) if one and 'one_r' in L else L
    est = lambda b, w: estimate(b, eL, w, one, one)
    for i, (cls, attrs, body) in enumerate(secs, 1):
        if 'final' in cls and layout == 'cornell':
            out.append((cls, attrs, body)); continue
        col_mm, cap = page_cap(layout, L)
        chunks = re.split(r'(?=<div class="sec")', body)
        pre, parts = chunks[0], chunks[1:]
        if len(parts) < 2 or est(body, col_mm) <= cap * 1.15:
            out.append((cls, attrs, body)); continue
        pages, cur, cur_mm = [], [], 0.0
        for p in parts:
            e = est(p, col_mm) + eL['line_mm']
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


def balance(est, n, bad=()):
    """est 를 차례를 지키며 n 묶음으로 나눌 때, 가장 긴 묶음이 가장 짧아지는 자리(묶음마다 끝나는 차례)를 돌려준다.
    bad 에 든 자리에서는 끊지 않는다. 나눌 수 없으면 None."""
    m = len(est)
    acc = [0.0]
    for v in est:
        acc.append(acc[-1] + v)
    memo = {}

    def go(start, k):
        if (start, k) in memo:
            return memo[(start, k)]
        if k == 1:
            v = acc[m] - acc[start]
            best = (v, v * v, (m,))
        else:
            best = None
            for cut in range(start + 1, m - k + 2):
                if cut in bad:
                    continue
                rest = go(cut, k - 1)
                if rest is None:
                    continue
                v = acc[cut] - acc[start]
                cand = (max(v, rest[0]), v * v + rest[1], (cut,) + rest[2])
                if best is None or cand[:2] < best[:2]:
                    best = cand
        memo[(start, k)] = best
        return best
    r = go(0, n)
    return r and (r[0], r[2])


VOID = {'br', 'hr', 'wbr', 'col', 'img', 'input', 'meta', 'link', 'source'}
TAGS = re.compile(r'<!--.*?-->|<(/?)([a-zA-Z][\w:-]*)([^>]*)>', re.S)
SECIN = re.compile(r'(<div class="sec(?: cont)?"[^>]*>)(.*)</div>(\s*)$', re.S)


def top_blocks(inner):
    """덩어리(sec) 안의 내용을 맨 위 층 부품(소제목, 문장, 그림 상자, 표, 목록 …)으로 나눈다. 태그 짝이 맞지 않으면 None."""
    out, depth, start = [], 0, 0
    for m in TAGS.finditer(inner):
        if m.group(0).startswith('<!--'):
            continue
        close, name, rest = m.group(1), m.group(2).lower(), m.group(3)
        if name in VOID or rest.rstrip().endswith('/'):
            continue
        if not close:
            depth += 1
            continue
        depth -= 1
        if depth < 0:
            return None
        if depth == 0:
            out.append(inner[start:m.end()])
            start = m.end()
    if depth or not out:
        return None
    out[-1] += inner[start:]
    return out


def split_book(secs, layout, L, notes):
    """핸디북·미니북: 한 쪽에 다 들어가지 않는 쪽을 여러 쪽으로 나눈다.
    덩어리(sec) 사이뿐 아니라 덩어리 안의 부품 사이에서도 끊고(소제목 바로 뒤는 빼고), 나눈 쪽끼리 분량이 고르게 한다.
    끊긴 덩어리의 뒷부분은 <div class="sec cont"> 가 된다."""
    col_mm, cap = page_cap(layout, L)
    gap = L['line_mm']
    out = []
    for i, (cls, attrs, body) in enumerate(secs, 1):
        body = re.sub(r'</div>\s*<div class="sec cont">', '', body)   # 앞서 끊어 둔 덩어리는 이어 붙이고 새로 나눈다
        chunks = re.split(r'(?=<div class="sec(?: cont)?")', body)
        pre, parts = chunks[0], chunks[1:]
        if not parts or estimate(body, L, col_mm, True) <= cap * 1.1:
            out.append((cls, attrs, body)); continue
        units = []    # [어림 높이, 덩어리 차례, 부품 html(None 이면 덩어리 통째), 덩어리의 첫 부품인지, 뒤에서 끊으면 안 되는지]
        opens = {}
        for k, part in enumerate(parts):
            m = SECIN.match(part)
            blocks = top_blocks(m.group(2)) if m else None
            if not blocks:
                units.append([estimate(part, L, col_mm, True) + gap, k, None, True, False]); continue
            opens[k] = (m.group(1), m.group(3))
            for j, blk in enumerate(blocks):
                units.append([estimate(blk, L, col_mm, True) + (gap if j == 0 else 0), k, blk, j == 0, bool(re.match(r'\s*<h[23]\b', blk))])
        est = [u[0] for u in units]
        bad = {c + 1 for c, u in enumerate(units) if u[4]}
        # 부품 하나(소제목은 바로 뒤 부품과 한 몸)가 혼자서 쪽을 넘으면 더 잘게 나눠도 소용없다. 그 높이까지만 줄인다.
        solo = run = 0.0
        for u in units:
            run += u[0]
            if not u[4]:
                solo, run = max(solo, run), 0.0
        limit = max(cap * 1.1, solo, run) + 0.01    # 0.01 은 높이를 더하고 뺄 때 생기는 소수 오차 몫
        n = max(1, -(-int(sum(est)) // int(cap * 1.08)))   # 조금 넘는 것은 결과 화면이 글자를 줄여 맞춘다
        best = None
        while n <= len(units):
            best = balance(est, n, bad) or balance(est, n)
            if best and best[0] <= limit:
                break
            n += 1
        if not best or n == 1:
            out.append((cls, attrs, body)); continue
        notes.append(f'{i}번째 쪽(「{dict(ATTR.findall(attrs)).get("title", "")}」)은 {LAYOUT_NAME[layout]} 한 쪽에 다 들어가지 않아 {n}쪽으로 나눴습니다.')
        start = 0
        for end in best[1]:
            html_, cur = [], None
            for est_, k, blk, first, _ in units[start:end]:
                if blk is None:
                    html_.append(parts[k]); cur = None; continue
                if k != cur:
                    if cur is not None:
                        html_.append('</div>' + opens[cur][1])
                    html_.append(opens[k][0] if first else '<div class="sec cont">')
                    cur = k
                html_.append(blk)
            if cur is not None:
                html_.append('</div>' + opens[cur][1])
            out.append((cls, attrs, (pre if start == 0 else '') + ''.join(html_)))
            start = end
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
    ap.add_argument('--layout', choices=list(LAYOUT_NAME), default=None)   # 말이 없으면 preset.json 의 짜임, 그것도 없으면 두 단(시험 요약본은 한 단)
    ap.add_argument('--pad', choices=['blank', 'lines', 'dots'], default=pick('pad', ('blank', 'lines', 'dots'), 'blank'))
    ap.add_argument('--blank', action=argparse.BooleanOptionalAction, default=pre.get('blank') is True)   # preset.json 에 blank 가 있으면 기본으로 켜짐(--no-blank 로 끔)
    ap.add_argument('--pick', action=argparse.BooleanOptionalAction, default=pre.get('pick') is True)     # 둘 중 고르기로 열기(preset.json 에 pick 이 있으면 기본으로 켜짐)
    ap.add_argument('--unit', default='')
    ap.add_argument('--by', default='')
    ap.add_argument('--foot', default='')
    ap.add_argument('--credit', action=argparse.BooleanOptionalAction, default=True)   # 스킬 출처 줄(--no-credit 로 뺌)
    ap.add_argument('--merge-title', dest='merge_title', default='', help='촘촘 세 단으로 쪽을 합칠 때 쓸 큰 제목(단원 이름)')
    ap.add_argument('--cover', action=argparse.BooleanOptionalAction, default=pre.get('cover') is not False)   # 핸디북·미니북의 표지(--no-cover 로 뺌)
    ap.add_argument('--cover-title', dest='cover_title', default='', help='핸디북·미니북 표지에 쓸 제목(단원 이름)')
    ap.add_argument('--title', default='')
    ap.add_argument('--debug', action='store_true', help=argparse.SUPPRESS)   # 쪽마다 어림한 높이를 알려 준다(틀을 고칠 때 맞춰 보는 용도)
    ap.add_argument('--out', default='')
    a = ap.parse_args()
    if not a.layout:
        a.layout = pick('layout', LAYOUT_NAME, 'one' if a.style == 'exam' else 'two')

    src = Path(a.pages).read_text('utf-8')
    secs = SEC.findall(src)
    must, look = [], []
    if not secs:
        sys.exit('[고칠 것] <section class="page" data-title="…"> 쪽이 하나도 없습니다.')
    L = LAYOUT[a.style]
    notes = []
    if a.layout in ('memo', 'cornell', 'one'):
        secs = split_pages(secs, a.layout, L, notes)
    elif a.layout == 'dense':
        secs = merge_pages(secs, L, notes, html.escape(a.merge_title))
    book = BOOK.get(a.layout)     # 핸디북·미니북이면 그 판형의 값
    if book:
        secs = split_book(secs, a.layout, scaled_L(L, book['r'], book['v']), notes)
    slots, books = book_slots(len(secs), a.layout, a.cover) if book else ([('page', k) for k in range(len(secs))], 1)
    nos = {k: n for n, (what, k) in enumerate(slots, 1) if what == 'page'}   # 내용 쪽 차례 → 종이에 찍히는 쪽 번호
    total = len(slots)
    out_pages = []
    kinds = []    # 쪽마다 실제로 쓴 짜임
    heads = []    # 쪽마다 (쪽 번호, 큰 제목, 키워드): 표지의 차례와 키워드에 쓴다
    small_fig = False
    mini_over = False
    blank_no = 0  # 형광펜 낱말 수
    pick_no = 0   # 그 가운데 헷갈리는 짝(data-x)이 적힌 낱말 수
    n_pic = 0     # 비어 있는 그림 자리 수

    def band(i, label=None):
        no = label or f'{i:02d}'
        return f'  <div class="band"><span>{html.escape(a.unit)}</span><span>{html.escape(a.by)}{" / " if a.by else ""}{no}</span></div>\n'

    # 스킬 출처 줄은 첫 쪽과 마지막 쪽에만 넣는다(미니북은 권마다 표지와 마지막 쪽)
    per = book['per'] if a.layout == 'mini' else total
    credit_on = {n for n in range(1, total + 1) if n % per in (1 % per, 0)} if a.credit else set()

    def foot(i, layout=''):
        src = CREDIT if i in credit_on else ''
        # 미니북은 쪽이 좁아 왼쪽 글을 두지 않는다. 출처 줄이 없는 쪽에는 빈 <i>를 앞에 둬서 쪽 번호가 첫 칸이 되지 않게 한다
        # (결과 화면과 편집실이 「아래 띠의 첫 span」을 왼쪽 글로 읽는다)
        left = ('' if src else '<i></i>') if layout == 'mini' else f'<span>{html.escape(a.foot)}</span>'
        return f'  <div class="foot">{left}{src}<span>{i} / {total}</span></div>\n'

    for idx, (cls, attrs, body) in enumerate(secs):
        i = nos[idx]
        at = dict(ATTR.findall(attrs))
        title = at.get('title', '').strip()
        final = 'final' in cls
        kind = page_kind(body)
        if kind and book:
            must.append(f'{i}쪽: {LAYOUT_NAME[a.layout]}에는 만다라트 묶음과 가지 목록을 넣지 못합니다. 소제목 덩어리(sec)로 씁니다.')
            kind = ''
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
        heads.append((i, title, at.get('kw', '').strip()))
        if not title:
            must.append(f'{i}쪽: data-title(큰 제목)이 없습니다.')
        if re.search(r'<img|data:image|<canvas|<image\b', PIC.sub('', body), re.I):
            must.append(f'{i}쪽: 그림 파일·이미지가 들어 있습니다. 그림은 <svg> 안에 선·도형·글자로 직접 그립니다. 사진을 넣을 곳은 그림 자리(<div class="fig pic">)로 비워 둡니다(references/parts.md).')
        pics = PIC.findall(body)
        n_pic += sum(1 for _, inner in pics if '<img' not in inner)
        if any(not PIC_SRC.search(tag) for _, inner in pics for tag in re.findall(r'<img\b[^>]*>', inner)):
            must.append(f'{i}쪽: 그림 자리에는 결과 화면에서 넣은 그림(파일 안에 담긴 것)만 둘 수 있습니다. 주소로 불러오는 그림은 지우고 칸을 비워 둡니다.')
        if len(pics) > 2 and layout not in ('mandal', 'tree'):
            look.append(f'{i}쪽: 그림 자리가 {len(pics)}개입니다. 한 쪽에 둘까지가 알맞습니다(칸만큼 글 자리가 줄어듭니다).')
        if pics and layout in ('mandal', 'tree'):
            must.append(f'{i}쪽: 만다라트와 가지 지도에는 그림 자리를 둘 수 없습니다. 두 단이나 핸디북 쪽에 둡니다.')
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
        elif layout == 'mini':
            if n2 > book['h2']:
                look.append(f'{i}쪽: 소제목(h2)이 {n2}개입니다. 미니북은 한 쪽에 덩어리 하나, 소제목은 많아야 {book["h2"]}개가 알맞습니다.')
            if re.search(r'<svg[^>]*viewBox="\s*[-\d.]+\s+[-\d.]+\s+(2[5-9]\d|[3-9]\d\d)', body):
                small_fig = True
        elif book:      # 덩어리가 쪽을 넘어 이어지면 소제목 없는 쪽도 있다
            if n2 > book['h2']:
                look.append(f'{i}쪽: 소제목(h2)이 {n2}개입니다. {LAYOUT_NAME[layout]}은 한 쪽에 {book["h2"]}개까지가 알맞습니다.')
        elif a.style == 'exam' and layout == 'one' and not final:   # 시험 요약본 한 단: 본문 소제목 3~5개 + 핵심 시험 포인트
            n_body = sum(1 for t in re.findall(r'<h2[^>]*>(.*?)</h2>', body, re.S) if '시험 포인트' not in TAG.sub('', t))
            if not 3 <= n_body <= 5:
                look.append(f'{i}쪽: 소제목(h2)이 {n_body}개입니다. 시험 요약본은 한 쪽에 3~5개가 알맞습니다(「핵심 시험 포인트」는 세지 않습니다).')
            if 'class="points"' not in body:
                look.append(f'{i}쪽: 쪽 끝에 「핵심 시험 포인트」(<ol class="points">)가 없습니다. 그 쪽에서 꼭 알아 둘 문장 서너 개를 마지막 덩어리로 둡니다.')
        elif layout in FLOW and not final and not 1 <= n2 <= (6 if layout == 'one' or a.style == 'exam' else 4):
            look.append(f'{i}쪽: 소제목(h2)이 {n2}개입니다. 한 쪽에 1~{6 if layout == "one" or a.style == "exam" else 4}개가 알맞습니다.')
        if 'class="duo' in body and layout != 'one':
            look.append(f'{i}쪽: 나란히 칸(duo)은 한 단 짜임(--layout one)에서만 옆으로 놓입니다. 이 짜임에서는 위아래로 쌓입니다.')
        if 'colbreak' in body:
            look.append(f'{i}쪽: colbreak 는 쓰지 않습니다. 내용은 왼쪽 단을 채우고 저절로 오른쪽 단으로 넘어갑니다(무시하고 만듭니다).')

        col_mm, cap = page_cap(layout, L)
        eL = dense_L(L) if layout == 'dense' else scaled_L(L, BOOK[layout]['r'], BOOK[layout]['v']) if layout in BOOK else L
        if layout == 'one' and 'one_r' in L:
            eL = scaled_L(L, L['one_r'])
        hls = list(HL.finditer(body))
        blank_no += len(hls)
        for m_hl in hls:
            attrs_hl, word = m_hl.group(1), m_hl.group(2)
            x = HLX.search(attrs_hl)
            if not x:
                continue
            pick_no += 1
            w = html.unescape(TAG.sub('', word)).strip()
            xw = html.unescape(x.group(1)).strip()
            if not xw or xw == w:
                must.append(f'{i}쪽: 형광펜 낱말 「{w}」의 헷갈리는 짝(data-x)이 비었거나 낱말과 같습니다. 다른 말을 적거나 data-x 를 지웁니다.')
                continue
            josa = josa_leak(w, xw, body[m_hl.end():m_hl.end() + 40])
            if josa:
                look.append(f'{i}쪽: 「{w} / {xw}」 뒤에 붙은 「{josa}」 때문에 답이 보입니다(받침이 달라 한쪽에만 맞습니다). 받침이 같은 짝으로 바꾸거나 「만」, 「이다」처럼 받침을 가리지 않는 말이 뒤에 오게 문장을 바꿉니다.')
        # 둘 중 고르기로 열리는 파일은 짝과 괄호만큼 글이 길어진다
        est_body = HL.sub(lambda m: (lambda x: f'( {m.group(2)} / {x.group(1)} )' if x else m.group(0))(HLX.search(m.group(1))), body) if a.pick else body
        est = estimate(est_body, eL, col_mm, layout in BOOK or layout == 'one', layout == 'one') if layout in FLOW else cap * 0.8
        if a.debug:
            print(f'[어림] {i}쪽 {est:.0f}mm / {cap:.0f}mm')
        if est > cap * 1.22:
            must.append(f'{i}쪽: 내용이 넘칠 것 같습니다(어림 {est:.0f}mm / 쪽 {cap:.0f}mm). 문장을 줄이거나 그림 세로를 줄입니다.')
            mini_over = mini_over or layout == 'mini'
        elif est > cap * 1.0:
            look.append(f'{i}쪽: 꽉 찹니다(어림 {est:.0f}mm / {cap:.0f}mm). 결과 화면이 글자를 조금 줄여 맞추고, 그래도 넘치면 빨간 테두리를 띄웁니다.')
        elif est < cap * 0.55:
            look.append(f'{i}쪽: 절반쯤 비었습니다(어림 {est:.0f}mm / {cap:.0f}mm). 결과 화면이 글자와 간격을 늘려 채우지만 많이 비면 성겨 보입니다. 자료 안의 개념을 비교 표나 그림으로 더 풀 수 있으면 풀고, 자료가 적으면 그대로 둡니다(자료 밖 내용으로 채우지 않음).')

        swap = MONO if a.style == 'mono' else None
        if swap:
            body = re.sub(r'<svg.*?</svg>', lambda m: re.sub(
                r'#[0-9a-fA-F]{6}\b', lambda c: swap.get(c.group(0).lower(), c.group(0)), m.group(0)), body, flags=re.S)
        if layout == 'cornell':
            body = add_cues(body, look, i)
        body = wrap_jamo(body)
        body = re.sub(r'<h2([^>]*)>(?!\s*<span)(.*?)</h2>', r'<h2\1><span>\2</span></h2>', body, flags=re.S)
        if a.style == 'exam':     # 소제목 번호(/ 01)는 틀이 붙이므로 글 앞의 「1.」 은 뺀다
            body = re.sub(r'(<h2[^>]*><span>)\s*(?:\d{1,2}[.)]|[①-⑩])\s*', r'\1', body)
        kw = at.get('kw', '').strip()
        if layout == 'mandal':
            inner = build_mandal(body, title, at, must, look, i)
        elif layout == 'tree':
            inner = build_tree(body, title, at, must, look, i, a.style)
        elif layout == 'dense':
            inner = f'  <div class="cols dense">\n{body.strip()}\n  </div>\n'
        elif layout in BOOK:
            inner = f'  <div class="cols {BOOK[layout]["cls"]}">\n{body.strip()}\n  </div>\n'
        elif layout == 'one':
            inner = f'  <div class="cols one">\n{body.strip()}\n  </div>\n'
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
            f'<section class="page{html.escape(cls)}" data-no="{i}">\n' + ('' if layout == 'mini' else band(i))
            + f'  <div class="head"><h1>{title}</h1><small>{kw}</small></div>\n' + inner
            + foot(i, layout) + '</section>'
        )

    if mini_over:
        must.append('미니북 한 쪽에는 소제목 하나와 글 8~10줄(작은 그림이 있으면 글 4~5줄)이 들어갑니다. 쪽마다 덩어리 하나씩으로 다시 나눠 씁니다(references/parts.md 의 「작은 책 짜임」).')
    if book:
        # 표지와 메모 쪽을 끼우고, A4 가로 한 장(sheet)마다 쪽을 묶는다. 쪽은 읽는 순서대로 두고 접는 배치는 틀이 한다.
        e = html.escape
        toc, kws = [], []
        for no, t, kw in heads:
            if t and (not toc or toc[-1][0] != t):
                toc.append((t, no))
            for w in (x.strip() for x in kw.split('·')):
                if w and w not in kws:
                    kws.append(w)
        ctitle = e(a.cover_title or a.merge_title) or merged_title([t for t, _ in toc]) or e(a.unit) or '단권화'
        if a.cover and a.layout == 'mini' and text_len(ctitle) > 18:
            look.append(f'표지 제목이 깁니다({text_len(ctitle)}자). 미니북 표지는 16자 안쪽이 알맞습니다. --cover-title "단원 이름" 으로 줄입니다.')
        room = book['per'] - (1 if a.cover else 0)
        if books > 1:
            notes.append(f'내용이 {len(secs)}쪽이라 미니북 {books}권(A4 {books}장)이 되었습니다. 한 권에 담으려면 내용을 {room}쪽으로 줄입니다.')
        n_memo = sum(1 for what, _ in slots if what == 'memo')
        if n_memo:
            notes.append(f'남는 쪽 {n_memo}개는 메모 쪽으로 채웠습니다.')

        def cover(no, b):
            part = f'<small>{b + 1}권</small>' if books > 1 else ''
            s = f'<section class="page cover" data-no="{no}">\n  <p class="cu">{e(a.unit)}</p>\n'
            s += (f'  <div class="ct"><h1><span>{ctitle}</span>{part}</h1>' + (f'<p class="cf">{e(a.foot)}</p>' if a.foot else '')
                  + (f'<p class="ck">{" · ".join(kws[:5])}</p>' if kws else '') + '</div>\n')
            if a.layout == 'handy' and len(toc) > 1:
                s += '  <ol class="toc">' + ''.join(f'<li><span>{t}</span><i>{n}</i></li>' for t, n in toc) + '</ol>\n'
            return s + f'  <div class="cn"><span>학번</span><span>이름</span></div>\n  <div class="foot"><span></span>{CREDIT if a.credit else ""}<span></span></div>\n</section>'

        def memo(no):
            return (f'<section class="page memo" data-no="{no}">\n' + ('' if a.layout == 'mini' else band(no))
                    + '  <div class="head"><h1>메모</h1><small></small></div>\n  <div class="pad lines"></div>\n' + foot(no, a.layout) + '</section>')

        made = [cover(n, k) if what == 'cover' else memo(n) if what == 'memo' else out_pages[k] for n, (what, k) in enumerate(slots, 1)]
        out_pages = [f'<div class="sheet {a.layout}" data-unit="{e(a.unit)}" data-foot="{e(a.foot)}">\n' + '\n\n'.join(made[k:k + book['per']])
                     + f'\n{GUIDE[a.layout]}\n</div>' for k in range(0, len(made), book['per'])]

    if n_pic:
        notes.append(f'그림 자리 {n_pic}곳이 비어 있습니다. 결과 화면에서 칸을 눌러 그림 파일을 넣습니다(끌어다 놓기, 붙여 넣기도 됩니다). 넣은 뒤 [저장]하면 그림까지 파일에 담깁니다.')
    if (a.blank or a.pick) and not blank_no:
        look.append('빈칸으로 바꿀 형광펜 낱말(class="hl")이 하나도 없습니다. 외워야 할 낱말에 hl 을 붙입니다.')
    elif a.pick and not pick_no:
        look.append('둘 중 고르기로 바꿀 낱말이 없어 모두 빈칸으로 나옵니다. 형광펜 낱말에 헷갈리는 짝을 적습니다: <span class="hl" data-x="짝">낱말</span> (references/parts.md).')

    doc = TEMPLATE.read_text('utf-8')
    title = a.title or (a.unit + ' 단권화' if a.unit else '단권화')
    body_cls = a.style + ('" data-start="pick' if a.pick else '" data-start="blank' if a.blank else '')   # 그 모드로 열리게(빈칸, 고르는 말, 정답 쪽은 결과 화면이 만든다)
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
    if book:
        desc += f' (A4 가로 {len(out_pages)}장' + (', 첫 쪽은 표지' if a.cover else '') + ')'
    if small_fig and a.layout == 'mini':
        look.append('미니북은 쪽이 좁아 가로 300으로 그린 그림이 0.75배쯤으로 줄어듭니다. 결과 화면이 이름표를 겹치지 않는 만큼 키우지만, 이 짜임에 맞춰 새로 그릴 때는 viewBox 가로를 200으로 잡고 이름표를 줄입니다.')
    elif small_fig:
        look.append('촘촘 세 단은 단이 좁아 가로 300으로 그린 그림이 0.6배쯤으로 줄어듭니다. 결과 화면이 이름표를 겹치지 않는 만큼 키우지만, 이 짜임에 맞춰 새로 그릴 때는 viewBox 가로를 200으로 잡고 이름표를 줄입니다.')
    if a.layout == 'memo' and a.pad != 'blank':
        desc += ' (필기 칸에 ' + {'lines': '줄', 'dots': '점 모눈'}[a.pad] + ')'
    if a.pick:
        desc += f' · 둘 중 고르기로 열림(고르기 {pick_no}개' + (f', 빈칸 {blank_no - pick_no}개' if blank_no > pick_no else '') + ' + 정답 쪽)'
    elif a.blank:
        desc += f' · 빈칸 모드로 열림(빈칸 {blank_no}개 + 정답 쪽)'
    if not a.credit:
        desc += ' · 출처 줄 뺌'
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
