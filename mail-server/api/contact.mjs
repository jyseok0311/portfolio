// 연락하기 창에서 받은 내용을 Resend로 보내는 Vercel 함수.
// 이 폴더는 홈페이지와 별개로 Vercel의 portfolio-mail 프로젝트에 직접 올린다(vercel.com/drop). 고치면 다시 올려야 한다.
// 키는 그 프로젝트 설정의 환경 변수 RESEND_API_KEY에만 둔다. 이 저장소는 공개되어 있으니 여기에 적지 않는다.
// 도메인을 인증하지 않은 Resend 계정은 가입한 주소로만 보낼 수 있으므로 TO는 Resend 가입 주소와 같아야 한다.
const TO = "seokay85@gmail.com";
const FROM = "포트폴리오 홈페이지 <onboarding@resend.dev>";
const ORIGINS = ["https://jyseok-portfolio.vercel.app", "https://jyseok0311.github.io"];

// 반복 전송 막기: 한 사람은 10분에 3통, 모두 합쳐 1시간에 20통까지.
// 서버가 켜져 있는 동안의 기억이라 완벽하지는 않지만, Resend의 하루 100통 한도를 한꺼번에 쓰는 일을 줄인다.
const MINUTE = 60_000, sent = [];
const tooMany = (ip) => {
  const now = Date.now();
  while (sent.length && now - sent[0].at > 60 * MINUTE) sent.shift();
  if (sent.length >= 20 || sent.filter((s) => s.ip === ip && now - s.at < 10 * MINUTE).length >= 3) return true;
  sent.push({ ip, at: now });
  return false;
};

const reply = (request, status, body) => {
  const origin = request.headers.get("origin");
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return new Response(body && JSON.stringify(body), { status, headers });
};

export function OPTIONS(request) {
  return reply(request, 204, null);
}

export async function POST(request) {
  if (!ORIGINS.includes(request.headers.get("origin"))) return reply(request, 403, { error: "origin" });
  const key = process.env.RESEND_API_KEY;
  if (!key) return reply(request, 503, { error: "not-configured" });

  const data = await request.json().catch(() => null);
  const email = typeof data?.email === "string" ? data.email.trim() : "";
  const message = typeof data?.message === "string" ? data.message.trim() : "";
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+$/.test(email) || email.length > 200 || !message || message.length > 5000) {
    return reply(request, 400, { error: "input" });
  }
  // 사람에게는 보이지 않는 칸이 채워졌으면 자동 입력으로 보고 버린다
  if (data.botcheck) return reply(request, 200, { ok: true });
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (tooMany(ip)) return reply(request, 429, { error: "too-many" });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: "포트폴리오를 보고 연락드립니다",
        text: `${message}\n\n보낸 사람: ${email}`,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) return reply(request, 200, { ok: true });
    const answer = await res.json().catch(() => ({}));
    console.error("Resend 거절:", res.status, answer.name);
  } catch (err) {
    console.error("Resend 연결 실패:", err.name);
  }
  return reply(request, 502, { error: "send" });
}
