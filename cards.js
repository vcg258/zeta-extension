// 전개 카드: 이야기가 막혔을 때 새 사건을 골라 입력창에 채워 주는 카드.
// 어떤 장르의 플롯에도 어울리도록 배경을 특정하지 않는 문장으로 썼다.
const EVENT_CARDS = [
  { title: "돌발 상황", text: "그때, 예상치 못한 큰 소리가 주변을 뒤흔들었다." },
  { title: "새 인물 등장", text: "그때, 낯선 누군가가 우리 쪽으로 걸어왔다." },
  { title: "뜻밖의 발견", text: "그때, 무언가 반짝이는 것이 눈에 들어왔다." },
  { title: "시간 압박", text: "그때, 시간이 얼마 남지 않았다는 사실이 떠올랐다." },
  { title: "숨겨진 비밀", text: "그때, 상대가 무언가를 숨기고 있다는 걸 눈치챘다." },
  { title: "주도권 넘기기", text: "나는 더 대답하지 않고, 상대가 먼저 움직이길 말없이 기다렸다." },
];
const CARD_COUNT = 3; // 한 번에 보여 줄 카드 수

// 버튼 아이콘: 손에 쥔 것처럼 부채꼴로 펼친 카드 두 장. 제타의 다른 아이콘 버튼처럼 선으로 그린다.
// (그냥 겹친 사각형 두 개는 "복사" 아이콘으로 읽혀서 기울여 펼쳤다)
const CARD_ICON = `
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
       stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="6.5" y="4" width="10" height="14" rx="2" transform="rotate(-14 11.5 20)" />
    <rect class="zx-icon-front" x="7.5" y="4" width="10" height="14" rx="2" transform="rotate(12 12.5 20)" />
  </svg>`;

let cardButton = null;
let cardPanel = null;

// 화면 오른쪽 아래에 카드 버튼과 카드 패널을 붙인다. (모양은 cards.css)
function setupCards() {
  cardButton = document.createElement("button");
  cardButton.className = "zx-card-button";
  cardButton.innerHTML = CARD_ICON; // 코드에 고정된 문자열이라 innerHTML을 써도 안전하다
  cardButton.title = "전개 카드";
  cardButton.setAttribute("aria-label", "전개 카드 열기");
  cardButton.setAttribute("aria-expanded", "false");
  cardButton.addEventListener("click", toggleCardPanel);

  cardPanel = document.createElement("div");
  cardPanel.className = "zx-card-panel";
  cardPanel.hidden = true;

  document.body.append(cardButton, cardPanel);
}

// 버튼을 누를 때마다 카드를 새로 뽑아서 열고, 열려 있으면 닫는다.
function toggleCardPanel() {
  if (!cardPanel.hidden) {
    closeCardPanel();
    return;
  }
  const heading = document.createElement("p");
  heading.className = "zx-card-heading";
  heading.textContent = "다음 장면에 넣을 사건";

  cardPanel.replaceChildren(heading, ...pickCards().map(createCard));
  cardPanel.hidden = false;
  cardButton.setAttribute("aria-expanded", "true");
}

function closeCardPanel() {
  cardPanel.hidden = true;
  cardButton.setAttribute("aria-expanded", "false");
}

// 카드 목록을 섞어서 앞에서 CARD_COUNT장을 고른다.
function pickCards() {
  return [...EVENT_CARDS].sort(() => Math.random() - 0.5).slice(0, CARD_COUNT);
}

// 카드 하나: 제목 + 보낼 문장 미리보기(제타 지문처럼 기울여 보여 준다).
function createCard(card) {
  const el = document.createElement("button");
  el.className = "zx-card";

  const title = document.createElement("span");
  title.className = "zx-card-title";
  title.textContent = card.title;

  const preview = document.createElement("span");
  preview.className = "zx-card-text";
  preview.textContent = card.text;

  el.append(title, preview);
  el.addEventListener("click", () => {
    fillInput(card.text);
    closeCardPanel();
    setCardHint(false);
  });
  return el;
}

// 막힘으로 판정되면 버튼 모서리에 작은 점을 띄운다. 카드를 자동으로 띄우지는 않는다.
function setCardHint(on) {
  cardButton.classList.toggle("zx-hint", on);
}

// 입력창에 문장을 채운다. 전송은 유저가 직접 한다.
// React 같은 프레임워크가 관리하는 입력창은 input.value = text 만으로는 화면 상태가 갱신되지 않는다.
// 그래서 브라우저 원래의 value setter로 값을 넣고, input 이벤트를 보내서 "사람이 입력했다"고 알린다.
function fillInput(text) {
  const input = document.querySelector('textarea[name="message"]');
  if (!input) return;
  const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  setValue.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
}
