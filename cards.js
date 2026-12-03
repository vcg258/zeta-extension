// 전개 카드: 이야기가 막혔을 때 새 사건을 골라 입력창에 채워 주는 카드.
// 어떤 장르의 플롯에도 어울리도록 배경을 특정하지 않는 문장으로 썼다.
const EVENT_CARDS = [
  { icon: "⚡", title: "돌발 상황", text: "그때, 예상치 못한 큰 소리가 주변을 뒤흔들었다." },
  { icon: "🚪", title: "새 인물 등장", text: "그때, 낯선 누군가가 우리 쪽으로 걸어왔다." },
  { icon: "🔍", title: "뜻밖의 발견", text: "그때, 무언가 반짝이는 것이 눈에 들어왔다." },
  { icon: "⏳", title: "시간 압박", text: "그때, 시간이 얼마 남지 않았다는 사실이 떠올랐다." },
  { icon: "🤫", title: "숨겨진 비밀", text: "그때, 상대가 무언가를 숨기고 있다는 걸 눈치챘다." },
  { icon: "🎲", title: "주도권 넘기기", text: "나는 더 대답하지 않고, 상대가 먼저 움직이길 말없이 기다렸다." },
];
const CARD_COUNT = 3; // 한 번에 보여 줄 카드 수

let cardButton = null;
let cardPanel = null;

// 화면 오른쪽 아래에 🃏 버튼과 카드 패널을 붙인다. (모양은 cards.css)
function setupCards() {
  cardButton = document.createElement("button");
  cardButton.className = "zx-card-button";
  cardButton.textContent = "🃏";
  cardButton.title = "전개 카드";
  cardButton.addEventListener("click", toggleCardPanel);

  cardPanel = document.createElement("div");
  cardPanel.className = "zx-card-panel";
  cardPanel.hidden = true;

  document.body.append(cardButton, cardPanel);
}

// 버튼을 누를 때마다 카드를 새로 뽑아서 열고, 열려 있으면 닫는다.
function toggleCardPanel() {
  if (!cardPanel.hidden) {
    cardPanel.hidden = true;
    return;
  }
  cardPanel.replaceChildren(...pickCards().map(createCard));
  cardPanel.hidden = false;
}

// 카드 목록을 섞어서 앞에서 CARD_COUNT장을 고른다.
function pickCards() {
  return [...EVENT_CARDS].sort(() => Math.random() - 0.5).slice(0, CARD_COUNT);
}

function createCard(card) {
  const el = document.createElement("button");
  el.className = "zx-card";
  el.textContent = `${card.icon} ${card.title}`;

  const preview = document.createElement("small");
  preview.textContent = card.text;
  el.append(preview);

  el.addEventListener("click", () => {
    fillInput(card.text);
    cardPanel.hidden = true;
    setCardHint(false);
  });
  return el;
}

// 막힘으로 판정되면 버튼만 빛나게 한다. 카드를 자동으로 띄우지는 않는다.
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
