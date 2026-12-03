// 제타 채팅 화면에서 메시지를 읽어 오는 모듈.
// 클래스 이름은 DevTools로 확인한 값이다. 제타 화면 구조가 바뀌면 여기만 고치면 된다.
const SELECTOR = {
  bubble: ".message-context-menu-trigger", // 메시지 하나
  body: ".chat",                           // 메시지 본문
};

// 화면에 있는 모든 메시지를 [{ role, narration, dialogue }] 배열로 돌려준다.
function readMessages() {
  const bubbles = document.querySelectorAll(SELECTOR.bubble);
  return Array.from(bubbles).map(parseBubble);
}

// 말풍선 하나를 지문(<p><em>)과 대사(em 없는 <p>)로 나눈다.
function parseBubble(bubble) {
  const narration = [];
  const dialogue = [];
  const body = bubble.querySelector(SELECTOR.body);
  const paragraphs = body ? body.querySelectorAll("p") : [];
  // "?"로 끝나는 대사가 있으면 질문으로 본다. "?!"는 감정 섞인 반문이라 제외한다.
  let isQuestion = false;

  // 내 메시지는 <p> 없이 .chat 안에 글자만 들어 있으므로 통째로 대사로 본다.
  if (body && paragraphs.length === 0) {
    const text = body.textContent.trim();
    if (text) dialogue.push(text);
    if (text.endsWith("?")) isQuestion = true;
  }

  for (const p of paragraphs) {
    const text = p.textContent.trim();
    if (!text) continue;
    if (p.querySelector("em")) {
      narration.push(text);
    } else {
      dialogue.push(text);
      if (text.endsWith("?")) isQuestion = true;
    }
  }
  return { role: getRole(bubble), narration, dialogue, isQuestion };
}

// self-start / self-end 는 Tailwind 정렬 클래스라 바뀔 수 있다.
function getRole(bubble) {
  if (bubble.classList.contains("self-end")) return "user";
  if (bubble.classList.contains("self-start")) return "character";
  return "narrator"; // 정체 미확인 메시지 (서술 블록으로 추정)
}

// 새 메시지가 도착했을 때만 callback(메시지 배열)을 호출한다.
// - 스트리밍: 글자가 계속 바뀌므로, 마지막 변화 후 WAIT_MS 동안 조용할 때만 읽는다.
// - 가상 스크롤: 스크롤만 해도 DOM이 바뀌므로, 맨 아래에 있고 마지막 메시지가 달라졌을 때만 부른다.
const WAIT_MS = 800;

function watchChat(callback) {
  let timer = null;
  let lastKey = "";
  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!isAtBottom()) return; // 위로 스크롤해서 지난 대화를 보는 중
      const messages = readMessages();
      const last = messages[messages.length - 1];
      const key = last ? [...last.narration, ...last.dialogue].join("\n") : "";
      if (key === lastKey) return; // DOM만 바뀌고 새 메시지는 없음
      lastKey = key;
      callback(messages);
    }, WAIT_MS);
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

// 채팅 스크롤 상자는 column-reverse 구조라 맨 아래가 scrollTop 0, 위로 올리면 음수가 된다.
const BOTTOM_GAP = 50; // 맨 아래로 인정할 여유(px)

function isAtBottom() {
  const scroller = findScroller();
  return !scroller || Math.abs(scroller.scrollTop) < BOTTOM_GAP;
}

// 말풍선에서 부모로 올라가며 처음 만나는 스크롤 가능한 요소를 찾는다.
// (스크롤 상자의 클래스는 Tailwind라 바뀔 수 있어서 클래스 대신 성질로 찾는다)
function findScroller() {
  let el = document.querySelector(SELECTOR.bubble);
  while (el && !(el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) {
    el = el.parentElement;
  }
  return el;
}
