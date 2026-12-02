// 제타 페이지(와 채팅 iframe) 안에서 실행되는 스크립트.
// 지금은 어느 프레임에서 실행됐는지만 콘솔에 찍어서 로드 여부를 확인한다.
console.log("[zeta-extension] loaded in", location.host, window === window.top ? "(top)" : "(iframe)");
