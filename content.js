// 제타 페이지(와 채팅 iframe) 안에서 실행되는 스크립트.
console.log("[zeta-extension] loaded in", location.host, window === window.top ? "(top)" : "(iframe)");

// 말풍선은 채팅 iframe 안에만 있으므로, 그 프레임에서만 감시를 시작한다.
if (location.host === "frame.pingpong.ai") {
  setupCards();
  setupDialect();

  watchChat((messages) => {
    const last = messages[messages.length - 1];
    const preview = [...last.narration, ...last.dialogue].join(" ").slice(0, 30);
    console.log("[zeta-extension] 새 메시지:", last.role, "|", preview);

    // 내가 말하면 이야기가 다시 움직인 것이므로 힌트를 끈다.
    // 전송 후 입력창이 비워져도 input 이벤트가 오지 않으므로, 사투리 제안도 여기서 다시 검사한다.
    if (last.role === "user") {
      setCardHint(false);
      refreshDialectHints();
      return;
    }

    // 캐릭터가 말했을 때만 막힘 여부를 판단한다.
    if (last.role !== "character") return;
    const stall = checkStall(messages);
    console.log("[zeta-extension] 최근 캐릭터 메시지 중 질문", stall.questions, "/", stall.total, stall.stalled ? "→ 막힘!" : "");
    setCardHint(stall.stalled);
  });
}
