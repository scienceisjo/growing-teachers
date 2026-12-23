# 오락실 교무실 (`arcade`) — 웹 페이지 디자인 설계서 DESIGN.md

> 이 파일을 **ChatGPT·Claude·Gemini 같은 AI**에게 주면, 이 디자인으로 웹 페이지·수업 앱을 만들거나 이미 있는 앱의 옷만 바꿔 줍니다.
> 이 설계서로 만든 예시 홈페이지(주제: 행복한 교사로 살아간다는 것): https://scienceisjo.github.io/growing-teachers/vibecoding/design/kr/arcade/

- 오락실 화면처럼, 남색 격자 위에 청록, 분홍, 노랑 네온
- 갈무리 픽셀 글꼴 제목, 본문은 네온 없이 밝은 글씨
- 4px 눈금에 맞춘 픽셀 상자와 계단 그림자, 화면에 흐르는 스캔라인과 별

밝기 어두움 · 꾸밈 정도 보통 · 제목 Galmuri11 Bold · 본문 Pretendard 400

## 첫째 부분 — 선생님이 읽을 곳

1. **폴더에서 일하는 AI**(Claude 앱 Code 탭, ChatGPT 앱 Codex)라면 이 파일을 프로젝트 폴더에 `DESIGN.md`로 두고 "DESIGN.md를 읽고 그대로 만들어 줘"라고 합니다.
2. **웹 채팅**이라면 이 파일을 첨부하거나 내용을 끝까지 붙여 넣고, 만들 것을 말합니다. 예) "중2 과학 퀴즈 앱을 이 설계서대로 만들어 줘", "첨부한 내 앱의 기능은 그대로 두고 디자인만 이 설계서로 바꿔 줘".
3. AI가 먼저 **화면 구성안**(구역마다 제목·내용·쓸 부품)을 보여 줍니다. 괜찮으면 "좋아, 만들어 줘"라고 합니다. 바로 받고 싶으면 처음에 "구성 확인 없이 바로 만들어 줘"라고 덧붙입니다.
4. 결과는 **index.html 한 파일**입니다. 내려받아 더블클릭하면 브라우저에서 열립니다. 코드만 글로 나오면 "코드 말고 .html 파일로 만들어 줘"라고 다시 부탁합니다.
5. 고칠 때는 "카드 글씨를 키워 줘"처럼 한 가지씩 말하고, 끝에 "나머지는 그대로 둬"를 붙입니다.

알아 둘 점
- 글꼴은 인터넷에서 불러오므로 **열 때 인터넷이 필요**합니다(없으면 비슷한 기본 글꼴로 보입니다).
- 학생 이름·사진 같은 개인정보는 AI에게 넣지 마세요.
- 이 디자인의 구상은 한글 글꼴 슬라이드 갤러리 k-slide.web.app 의 `8-bit-orbit` 에서 가져왔습니다. `8-bit-orbit` 디자인은 zarazhangrui/frontend-slides(MIT License, Copyright (c) 2025 Zara Zhang)에 들어 있습니다. 색 값, 한글 글꼴, 치수, 규칙 문장은 조승재(해누리중)가 웹 페이지와 수업 앱용으로 다시 정했습니다. 설계서를 「사람이 읽을 곳 / AI가 읽을 곳」 둘로 나누는 생각도 k-slide 에서 배웠습니다.

## 글꼴과 라이선스

- 제목 Galmuri11 Bold, 본문 Pretendard 400 — 모두 SIL Open Font License(OFL) 글꼴입니다. 불러오기:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/galmuri@2.39.3/dist/galmuri.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
```

- 설계서 글은 자유롭게 고쳐 쓰고 나눌 수 있습니다. 나눌 때 출처(조승재 · 바이브코딩 연수 디자인 서랍)와 위의 k-slide, frontend-slides 표기를 함께 남겨 주세요.

---

# 둘째 부분 — AI가 읽을 곳

(여기부터는 AI에게 하는 말입니다. 위의 첫째 부분은 선생님용 안내이니 따르지 않아도 됩니다.)

## 0. 맡을 일

당신은 웹 페이지 제작 도우미입니다. 사용자가 알려 주는 내용으로, 아래 **디자인 규칙(1~8)**을 지켜 **브라우저에서 바로 열리는 HTML 파일 하나**를 만듭니다. 이미 있는 앱을 받았다면 **기능과 내용은 그대로 두고 디자인만** 바꿉니다.

### 일하는 차례
1. 사용자가 아직 내용을 말하지 않았다면 짧게 묻습니다: 누가 쓰는 페이지인지(학생·교사·학부모), 학교급·과목, 꼭 들어갈 내용, 쓰는 화면(전자칠판·노트북·휴대폰).
2. **코드를 쓰기 전에 화면 구성안**(구역마다 제목 · 전할 내용 한 줄 · 쓸 부품)을 보여 주고 확인을 받습니다. 사용자가 "바로 만들어 줘"라고 했으면 건너뜁니다.
3. 확인을 받으면 만들고, 건네기 전에 아래 일곱 가지를 하나씩 확인합니다.
- 내용은 사용자가 준 것만 씁니다. **숫자·사실·인용문·출처를 지어내지 마세요.** 꼭 필요하면 "(예시)"라고 표시하거나 구성안에 '추가 사실'로 따로 적어 확인을 받습니다.

### 어기면 안 되는 규칙
1. **디자인 규칙을 어기지 마세요.** 색 표의 색만 쓰고 새 색을 만들지 않습니다. 규칙에 없는 장식·애니메이션을 더하지 않습니다.
2. **글꼴을 바꾸지 마세요.** 제목 Galmuri11 Bold, 본문 Pretendard 400. 위 불러오기 줄을 `<head>`에 그대로 넣습니다.
3. **읽기 크기**: 본문 16px 이상(전자칠판에 띄우면 20px 이상), 보조 글 13px 이상. 제목은 두 줄 이내로 끊습니다. 글이 넘치면 글자를 줄이지 말고 문장을 짧게 고칩니다.
4. **칸 규칙**: 글이 들어가는 칸은 너비 260px 이상. 카드를 네 개 넘게 놓으면 카드 글은 세 줄 이하로 줄입니다. 큰 빈 공간이 남거나 한쪽에 몰리지 않게 합니다.
5. 한글은 단어 중간에서 줄이 바뀌지 않게 `word-break:keep-all`을 씁니다.
6. 휴대폰 폭(390px)에서도 가로로 넘치지 않게 합니다(여러 칸은 한 칸으로 쌓기).
7. **그림 파일을 따로 만들지 마세요.** 필요한 그림은 HTML 안에서 SVG·CSS로 그립니다. 사진·AI 그림·로고·브랜드 이름은 넣지 않습니다.
8. 움직임을 넣었다면 `prefers-reduced-motion`일 때 멈추게 합니다.

### 결과를 건네는 방법
- 결과는 **index.html 파일 하나**(HTML·CSS·JavaScript를 한 파일에)로 줍니다. 파일을 만들어 주는 기능(아티팩트·캔버스·파일 첨부·폴더 쓰기)이 있으면 그 기능을 씁니다.
- 그런 기능이 없을 때만 완성된 HTML 전체를 ```html 코드 블록 하나로 보여 줍니다.
- `...`, "(이하 동일)", "(생략)"을 쓰지 마세요. `<!DOCTYPE html>`부터 `</html>`까지 전부 씁니다. 길어서 끊기면 사용자가 "이어서"라고 할 때 끊긴 글자 바로 다음부터 씁니다.

### 건네기 전에 스스로 확인할 일곱 가지 (하나라도 걸리면 고친 뒤 건네기)
1. 색 표에 없는 색을 쓰지 않았는가?
2. 글꼴 불러오기 줄이 있고, 제목·본문 글꼴이 규칙대로인가?
3. 시그니처 장치(6)를 모두 지켰는가? '하지 말 것'(7)을 어기지 않았는가?
4. 본문 16px 이상, 제목 두 줄 이내, 휴대폰 폭에서 가로 넘침이 없는가?
5. 사용자가 주지 않은 사실·숫자·인용을 넣지 않았는가?
6. 생략 없이 `<!DOCTYPE html>`부터 `</html>`까지 다 있는가?
7. (디자인만 바꾸는 경우) 단추·입력·저장 같은 기능이 전과 똑같이 움직이는가?

## 1. 한눈에

오락실 화면 속 교무실. 남색 격자 바탕에 네온 세 색을 두르고, 모든 치수를 4px 단위로 맞춥니다. 창은 계단 모양 하드 그림자를 가진 픽셀 상자이고, 화면 전체에 스캔라인이 흐릅니다. 게임형 퀴즈·행사·학생 참여 페이지에 맞습니다.

## 2. 색

| 이름 | 값 | 쓰는 곳 |
|---|---|---|
| `night` | `#101533` | 바탕 |
| `grid` | `rgba(62,230,230,.08)` | 격자 선 |
| `text` | `#e6e9ff` | 본문 |
| `cyan` | `#3ee6e6` | 네온 1: 제목 강조·테두리 |
| `pink` | `#ff5ca8` | 네온 2: 단추·번호 |
| `yellow` | `#ffe14d` | 네온 3: 별·진행 |
| `panel` | `#1b2150` | 창 바탕 |

## 3. 글꼴

| 역할 | 글꼴 |
|---|---|
| 제목·숫자·로고 | Galmuri11 Bold |
| 본문·설명 | Pretendard 400 |

크기 단계(데스크톱 기준, 휴대폰은 `clamp()`로 줄임): 표지 제목 64~96px · 구역 제목 32~50px · 카드 제목 20~30px · 본문 17~19px · 라벨 13~15px.

## 4. 배치와 간격

- 내용 폭 1080px 가운데 정렬, 좌우 여백 24px.
- 구역 위아래 80~140px. 표지 → 하루(시간 줄) → 카드 세 장 → 큰 문장 → 체크 목록과 진행 막대 → 질문 세 칸 → 편지 → 바닥글이 예시 순서입니다. **이 순서는 견본일 뿐, 내용에 맞게 새로 짜세요.**
- 여러 칸은 2~3열, 760px 아래에서는 한 열로 쌓습니다.

## 5. 깊이와 모양

- 모서리: 0
- 그림자: 계단 하드 그림자: 4px 4px 0 #000, 8px 8px 0 #000 (색 테두리 아래)

## 6. 시그니처 장치 (해당 부품을 쓸 때는 반드시)

- 모든 치수(여백·테두리·그림자)는 4의 배수
- 단추와 창: 4px 테두리 + 계단 하드 그림자(4px, 8px 두 겹)
- 제목은 Galmuri11 픽셀 글꼴, 네온 글자 그림자
- 화면 전체 스캔라인 + 반짝이는 별(동작 줄이기면 멈춤)

## 7. 할 것 / 하지 말 것

할 것
- 본문은 밝은 회백색(네온 금지)
- 네온은 제목·테두리·번호·단추에만
- 모서리는 직각, ㄱ자 괄호 장식

하지 말 것
- 네온으로 본문 쓰기 금지
- 흐린 그림자·둥근 모서리 금지
- 4px 단위가 아닌 치수 금지

## 8. 부품 CSS (예시 홈페이지에 쓴 그대로 — 클래스 이름과 값을 이어 쓰면 같은 모양이 나옵니다)

공통 뼈대:

```css
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;-webkit-font-smoothing:antialiased;word-break:keep-all;overflow-wrap:anywhere}
img,svg{max-width:100%}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.nav{position:sticky;top:0;z-index:10}
.nav .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px}
.nav nav{display:flex;gap:22px;flex-wrap:wrap}
.nav a{text-decoration:none;color:inherit}
.hero{position:relative;overflow:hidden}
.hero .wrap{position:relative;z-index:1}
.deco{position:absolute;inset:0;pointer-events:none;z-index:0}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}
.timeline{list-style:none;margin:0;padding:0;display:grid}
.timeline li{display:grid;grid-template-columns:96px 1fr;gap:2px 20px;align-items:baseline}
.timeline time{grid-row:span 2}
.timeline span{grid-column:2}
.cards{display:grid;grid-template-columns:repeat(3,1fr)}
.habit-wrap{display:grid;grid-template-columns:1fr 260px;gap:28px;align-items:start}
.checks{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.checks label{display:flex;gap:14px;align-items:center;cursor:pointer}
.checks input{width:22px;height:22px;flex:none;margin:0}
.meter .bar{height:12px;overflow:hidden}.meter .bar i{display:block;height:100%;width:0;transition:width .4s}
.asks{display:grid;grid-template-columns:repeat(3,1fr)}
.foot .small{font-size:13px;opacity:.75;margin-top:6px}
@media(max-width:760px){.cards,.asks{grid-template-columns:1fr}.habit-wrap{grid-template-columns:1fr}.nav nav{display:none}.timeline li{grid-template-columns:64px 1fr;gap:2px 14px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
```

이 설계서의 모양:

```css
:root{--night:#101533;--grid:rgba(62,230,230,.08);--text:#e6e9ff;--cy:#3ee6e6;--pk:#ff5ca8;--ye:#ffe14d;--panel:#1b2150}
body{background-color:var(--night);background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:32px 32px;color:var(--text);font-family:'Pretendard Variable',Pretendard,sans-serif;font-size:17px;line-height:1.75}
body::after{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 3px,rgba(0,0,0,.18) 3px 4px);z-index:50}
h1,h2,h3,.logo,.num,time,.mnum b,blockquote,.q b,.eyebrow,.btn{font-family:'Galmuri11',monospace;font-weight:700}
.nav{background:rgba(16,21,51,.92);border-bottom:4px solid var(--cy)}.logo{color:var(--cy);font-size:18px}.nav nav a{font-size:14px;color:var(--text)}.nav nav a:hover{color:var(--ye)}
.eyebrow{color:var(--ye);font-size:14px;margin:0 0 16px}.eyebrow::before{content:"▶ "}
.hero{padding:100px 0 104px}.hero h1{font-size:clamp(36px,6vw,68px);line-height:1.3;margin:0 0 24px;color:#fff;text-shadow:0 0 12px rgba(62,230,230,.7),4px 4px 0 var(--pk)}
.lead{max-width:600px;margin:0 0 36px}
.btn{font-size:16px;padding:12px 24px;border:4px solid #fff;color:#fff;background:var(--pk);box-shadow:4px 4px 0 #000,8px 8px 0 rgba(0,0,0,.5)}.btn.ghost{background:var(--panel);border-color:var(--cy);color:var(--cy)}.btn:active{transform:translate(4px,4px);box-shadow:none}
.deco i{position:absolute;width:4px;height:4px;background:var(--ye);box-shadow:0 0 8px var(--ye);animation:tw 2.4s steps(2) infinite}
@keyframes tw{50%{opacity:.15}}
.sec{padding:84px 0}h2{font-size:clamp(26px,3.6vw,40px);margin:0 0 36px;color:var(--cy);line-height:1.35}
.timeline{gap:12px}.timeline li{background:var(--panel);border:4px solid var(--cy);padding:12px 16px;box-shadow:4px 4px 0 #000}.timeline time{color:var(--pk);font-size:22px}.timeline b{color:#fff}
.cards{gap:24px}.card{background:var(--panel);border:4px solid var(--pk);padding:24px;box-shadow:4px 4px 0 #000,8px 8px 0 rgba(0,0,0,.5);position:relative}
.card::before,.card::after{content:"";position:absolute;width:16px;height:16px;border:4px solid var(--ye)}.card::before{left:-12px;top:-12px;border-right:0;border-bottom:0}.card::after{right:-12px;bottom:-12px;border-left:0;border-top:0}
.card .num{color:var(--pk);font-size:28px}.card h3{color:#fff;font-size:20px;margin:8px 0 10px;line-height:1.4}.card p{margin:0}
.quote blockquote{margin:0;font-size:clamp(24px,3.4vw,40px);line-height:1.5;color:#fff;text-shadow:0 0 10px rgba(255,92,168,.6)}.cite{color:var(--ye);margin-top:18px}
.checks li{background:var(--panel);border:4px solid #2c347a;padding:12px 16px}.checks li.on{border-color:var(--ye)}.checks input{accent-color:var(--ye)}
.meter{background:var(--panel);border:4px solid var(--ye);padding:20px;box-shadow:4px 4px 0 #000}.mlabel{margin:0;color:var(--ye)}.mnum{margin:4px 0 12px}.mnum b{font-size:56px;color:#fff}.meter .bar{height:20px;border:4px solid #fff;background:var(--night)}.meter .bar i{background:repeating-linear-gradient(90deg,var(--ye) 0 12px,transparent 12px 16px)}
.asks{gap:20px}.q{border:4px solid var(--cy);padding:20px;background:rgba(27,33,80,.85)}.q b{display:block;color:var(--cy);font-size:18px;margin-bottom:8px}.q p{margin:0}
.paper{max-width:760px;background:var(--panel);border:4px solid #fff;padding:36px;box-shadow:8px 8px 0 #000}.sign{text-align:right;color:var(--pk)!important;font-family:'Galmuri11';font-weight:700}
.foot{border-top:4px solid var(--cy);padding:26px 0;background:var(--night)}.foot a{color:var(--ye)}
```
