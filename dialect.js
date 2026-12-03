// 사투리 보정: 입력창의 사투리를 찾아 표준어 뜻을 괄호로 붙이자고 제안한다. (예: 치아라 → 치아라(치워라))
// 원래 말투는 그대로 두고 AI의 오해만 줄이는 것이 목적이다.
// 자동으로 바꾸지 않는다. 유저가 제안 칩을 눌러야만 입력창이 바뀐다.
let dialectBar = null;

// 입력창 위에 제안 칩을 놓을 자리를 만들고, 입력할 때마다 다시 검사한다. (모양은 dialect.css)
function setupDialect() {
  dialectBar = document.createElement("div");
  dialectBar.className = "zx-dialect-bar";
  dialectBar.hidden = true;
  document.body.append(dialectBar);

  document.addEventListener("input", (event) => {
    if (event.target.matches(SELECTOR.input)) refreshDialectHints();
  });
}

// 단어가 한 단어의 시작에 있고, 뒤에 아직 "("가 없을 때만 찾는 패턴.
// 단어 시작을 보는 이유: "시다"가 "마시다"·"가시다" 안에서 잡히지 않게 하려고.
// $1 = 단어 앞 글자(공백·문장부호), 바꿀 때 그대로 되돌려 넣는다.
function dialectPattern(word) {
  return new RegExp(`(^|[^가-힣])${word}(?!\\()`, "g");
}

// 모든 지역 사전에서, 입력에 들어 있지만 아직 뜻이 붙지 않은 사투리를 찾는다.
function findDialect(text) {
  const found = [];
  for (const [region, words] of Object.entries(DIALECTS)) {
    for (const [word, meaning] of Object.entries(words)) {
      if (dialectPattern(word).test(text)) {
        found.push({ region, word, meaning });
      }
    }
  }
  return found;
}

// 입력창을 다시 읽어서 제안 칩을 새로 그린다. 찾은 게 없으면 숨긴다.
function refreshDialectHints() {
  const input = document.querySelector(SELECTOR.input);
  const found = input ? findDialect(input.value) : [];

  const label = document.createElement("span");
  label.className = "zx-dialect-label";
  label.textContent = "뜻 붙이기";

  dialectBar.replaceChildren(label, ...found.map(createDialectChip));
  dialectBar.hidden = found.length === 0;
}

// 칩 하나: "치아라 → 치워라". 누르면 입력창의 해당 단어 뒤에 (뜻)을 붙인다.
function createDialectChip({ region, word, meaning }) {
  const chip = document.createElement("button");
  chip.className = "zx-dialect-chip";
  chip.title = `${region} 사투리. AI가 뜻을 오해하지 않도록 괄호로 뜻을 붙입니다.`;
  chip.textContent = word;

  const hint = document.createElement("span");
  hint.textContent = `→ ${meaning}`;
  chip.append(hint);

  chip.addEventListener("click", () => {
    const input = document.querySelector(SELECTOR.input);
    fillInput(input.value.replace(dialectPattern(word), `$1${word}(${meaning})`));
  });
  return chip;
}
