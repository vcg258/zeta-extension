// 제타 페이지(와 채팅 iframe) 안에서 실행되는 스크립트.
console.log("[zeta-extension] loaded in", location.host, window === window.top ? "(top)" : "(iframe)");

// 말풍선은 채팅 iframe 안에만 있으므로, 그 프레임에서만 감시를 시작한다.
if (location.host === "frame.pingpong.ai") {
  watchChat((messages) => {
    const last = messages[messages.length - 1];
    const preview = [...last.narration, ...last.dialogue].join(" ").slice(0, 30);
    console.log("[zeta-extension] 새 메시지:", last.role, "|", preview, "| 최근 3개:", messages.slice(-3));
  });
}
