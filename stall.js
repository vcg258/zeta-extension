// 전개 막힘 감지.
// 캐릭터가 결정을 계속 유저에게 되묻기만 하면(질문으로 끝나는 대사가 많으면) 이야기가 멈춘 것으로 본다.
const STALL_WINDOW = 4;      // 최근 캐릭터 메시지 몇 개를 볼지
const STALL_THRESHOLD = 0.75; // 그중 질문이 들어간 메시지 비율이 이 이상이면 "막힘"

function checkStall(messages) {
  const recent = messages.filter((m) => m.role === "character").slice(-STALL_WINDOW);
  const questions = recent.filter((m) => m.isQuestion).length;
  const stalled = recent.length === STALL_WINDOW && questions / recent.length >= STALL_THRESHOLD;
  return { questions, total: recent.length, stalled };
}
