// 이 파일만 고치면 홈페이지 내용이 바뀝니다.
// 따옴표 안의 글자만 바꾸고, 쉼표와 괄호는 그대로 두세요.
// 고친 다음 "node build.mjs"를 실행하면 검색과 미리보기에 쓰이는 페이지도 새 내용으로 바뀝니다.

window.SITE = {
  name: "석재영",
  // 이름 위에 붙는 한 문장
  tagline: "정책 연구자",
  // "나에 대해"에 나오는 소속
  role: "부산대학교 AX·정보화혁신본부 전임연구원",
  headline: "흩어진 일을 모아 꽃피웁니다.",
  // \n 은 줄을 바꾸는 자리입니다.
  intro: "부산대학교에서 교직원의 AI 활용을 돕습니다.\n대학 정책을 연구하고, 필요한 웹 서비스는 직접 만듭니다.",
  about: "부산대학교에서 대학 정책을 연구하다가 지금은 교직원이 AI를 자기 업무에 쓰도록 돕고 있습니다. 공공정책학 박사과정에서 대학의 효율성을 연구하며, 공개 데이터로 누구나 쓸 수 있는 웹 서비스를 만듭니다.",
  email: "seokay85@gmail.com",
  // 연락하기 창의 내용을 메일로 보내는 주소. 코드는 mail-server/api/contact.mjs에 있고, Vercel의 portfolio-mail 프로젝트에 따로 올라가 있다. 비워 두면 방문자의 메일 앱을 연다.
  mailApi: "https://portfolio-mail-ten.vercel.app/api/contact",

  // 첫 화면에서 꽃으로 피어나는 글. 한글로 10자 안팎이 보기 좋습니다.
  flower: "어서 오세요",

  // 맨 아래 연락 화면에서 입자로 쓰이는 인사말. 한글로 5자 안팎이 보기 좋습니다.
  farewell: "또 만나요",

  // 외부 링크. 필요 없으면 줄을 지우세요.
  links: [
    { label: "GitHub", url: "https://github.com/jyseok0311" }
  ],

  // id: 프로젝트를 바로 여는 주소에 쓰는 영문 이름. 예: 홈페이지 주소 뒤에 project/ai-maestro/
  //     새 프로젝트는 미리보기 그림 images/share/<id>.jpg(1200×630)도 넣으세요.
  // kind: "업무" 또는 "개인". 화면 아래 메뉴에서 나눠 볼 때 쓰입니다.
  // cover: 프로젝트를 지날 때 입자가 모이는 모양.
  //   실제 자료로 그린 모양(그 프로젝트에만 씁니다. 숫자가 바뀌면 flower.html의 같은 이름 부분도 고쳐야 합니다):
  //   score, petals, weeks, pairs, panel, cctv, campus
  //   어느 프로젝트에나 쓸 수 있는 모양: lines(정돈되는 줄), ripple(물결), bloom(겹친 고리), dots(점 격자), helix(나선) 중 하나
  // coverNote: 입자 그림이 무엇을 나타내는지 알려 주는 한 줄.
  // image: 직접 찍은 사진이나 화면을 쓰려면 파일 이름을 적습니다. 예: "images/project1.jpg"
  // shot: 상세 창에만 보이는 결과물 화면(가로 세로 2:1). shotAlt에는 그 화면을 설명하는 글을 적습니다.
  // poster: 세로로 긴 포스터(A4 비율). 누르면 새 탭에서 크게 열립니다. posterAlt에는 설명을 적습니다.
  // link: 결과물 주소 하나. 여러 개면 link 대신 links에 이름과 주소를 적습니다.
  // press: 소개된 기사 목록. from(매체), title(제목), date(날짜), url(원문 주소)을 적습니다.
  projects: [
    {
      id: "ai-maestro",
      shot: "images/ai-maestro.webp",
      shotAlt: "AI 마에스트로 성과공유회 안내 페이지 첫 화면",
      title: "AI 마에스트로",
      kind: "업무",
      category: "AI 교육",
      year: "2026",
      cover: "score",
      coverNote: "빛줄기 21개는 참여자 21명, 높이는 역량 평균 2.85점에서 3.94점",
      image: "",
      summary: "행정 실무자 21명이 자기 업무용 AI 도구를 직접 만든 5개월 과정",
      problem: "AI 활용이 개인 수준에 머물렀고, 기존 교육은 실제 업무와 잘 이어지지 않았습니다.",
      work: "AX·정보화혁신본부 사업으로 20개 부서 실무자와 8주 교육, 8주 자율 스터디, 성과공유회를 진행했습니다. 운영 계획과 진행, 결과 정리에 참여했고, 미션 제출 현황을 실시간으로 보여 주는 자율 스터디 대시보드를 직접 만들었습니다.",
      result: "AI 활용 역량 자가진단이 5점 만점에 2.85점에서 3.94점으로 올랐고, 교육 만족도는 4.71점이었습니다. 자율 스터디에서는 결과물 100건이 나왔고 부서 동료 69명이 함께했습니다.",
      links: [
        { label: "성과공유회 보기", url: "https://ai-maestro-showcase.vercel.app/concert/" },
        { label: "교육 성과 보기", url: "https://ai-maestro-showcase.vercel.app/" },
        { label: "신청접수 페이지 보기", url: "https://ai-maestro-showcase.vercel.app/apply/" }
      ],
      press: [
        { from: "PNU 포커스", title: "AI 마에스트로 성과공유회 개최", date: "2026. 10. 30.", url: "https://www.pusan.ac.kr/kor/CMS/Board/Board.do?mCode=MN109&mode=view&board_seq=1511865" },
        { from: "PNU 포커스", title: "부산대, 실무자가 직접 만든 AI 에이전트로 행정 AX 확산", date: "2026. 9. 8.", url: "https://www.pusan.ac.kr/kor/CMS/Board/Board.do?mCode=MN109&mode=view&board_seq=1510928" },
        { from: "부산대 보도자료", title: "부산대, 실무자가 만든 ‘AI 에이전트’로 행정 AX 확산", date: "2026. 9. 3.", url: "https://www.pusan.ac.kr/kor/CMS/Board/Board.do?mCode=MN114&mode=view&board_seq=1510861" },
        { from: "부산일보", title: "부산대, 실무자가 만든 ‘AI 에이전트’로 행정 AX 확산", date: "2026. 9. 3.", url: "https://www.busan.com/view/busan/view.php?code=2026090314112969824" },
        { from: "국제신문", title: "“내 업무에 필요한 AI는 내가 직접 설계·개발한다”", date: "2026. 9. 3.", url: "http://www.kookje.co.kr/news2011/asp/newsbody.asp?key=20260903.99099001033" },
        { from: "아시아경제", title: "AI가 업무를 바꾼다… 부산대 직원들 직접 만든 ‘AI 에이전트’", date: "2026. 9. 3.", url: "https://www.asiae.co.kr/article/2026090310294345415" },
        { from: "중도일보", title: "부산대 직원 21명, 업무용 AI 에이전트 12건 개발", date: "2026. 9. 3.", url: "https://www.joongdo.co.kr/web/view.php?key=20260903010001009" },
        { from: "인더뉴스", title: "부산대, 20개 부서 실무자 AI 에이전트 개발…상향식 AX 확산", date: "2026. 9. 3.", url: "https://inthenews.co.kr/news/article.html?no=91342" },
        { from: "인디포커스", title: "부산대, 실무자가 만든 ‘AI 에이전트’로 행정 AX 확산", date: "2026. 9. 3.", url: "http://www.indifocus.kr/81577" },
        { from: "이뉴스투데이", title: "부산대 행정직원이 직접 ‘AI 직원’ 만든다…대학 행정 AX 혁신 속도", date: "2026. 9. 4.", url: "https://www.enewstoday.co.kr/news/articleView.html?idxno=2466670" }
      ]
    },
    {
      id: "manager-ai",
      poster: "images/manager-ai.webp",
      posterAlt: "관리자(실·과장) 대상 AI 특강 포스터. 2026년 11월 2일부터 3일까지 부산대 정보화교육관",
      title: "관리자 AI 특강",
      kind: "업무",
      category: "AI 교육",
      year: "2026",
      cover: "petals",
      coverNote: "꽃잎 다섯 장이 5점 만점, 채워진 만큼이 만족도 4.90점",
      image: "",
      summary: "실·과장이 AI로 보고서와 보도자료를 직접 만들어 본 이틀 과정",
      problem: "실무자 교육에 이어, 부서의 AI 활용을 이끌 관리자도 AI를 직접 써 볼 자리가 필요했습니다.",
      work: "수요조사 결과를 교육 주제와 일정에 반영하고, 회의자료와 분석보고서, 보도자료, 카드뉴스를 만드는 실습 중심으로 특강을 운영했습니다. 끝난 뒤에는 만족도 조사와 결과를 정리했습니다.",
      result: "실·과장급 관리자 27명이 신청했습니다. 만족도는 5점 만점에 4.90점이었고(17명 응답), 추가 개설 요청이 이어졌습니다.",
      link: "",
      press: [
        { from: "PNU 포커스", title: "실·과장 AI 에이전트 교육 전국 대학 최초 시행", date: "2026. 11. 10.", url: "https://www.pusan.ac.kr/kor/CMS/Board/Board.do?mCode=MN109&mode=view&board_seq=1512095" },
        { from: "부산대 보도자료", title: "부산대, 실·과장 대상 「AI 에이전트 교육」 대학 최초 시행", date: "2026. 11. 3.", url: "https://www.pusan.ac.kr/kor/CMS/Board/Board.do?mCode=MN114&mode=view&board_seq=1512260" },
        { from: "부산일보", title: "부산대, 실·과장 대상 ‘AI 에이전트 교육’ 대학 최초 시행", date: "2026. 11. 3.", url: "https://www.busan.com/view/busan/view.php?code=2026110310494469233" },
        { from: "중앙일보", title: "부산대, 실·과장 40여명 대상 ‘AI 에이전트’ 교육", date: "2026. 11. 3.", url: "https://www.joongang.co.kr/article/25475402" },
        { from: "국제신문", title: "AI에 맡길 일 아는 관리자, 더 나은 대학 행정 만든다", date: "2026. 11. 3.", url: "http://www.kookje.co.kr/news2011/asp/newsbody.asp?key=20261103.99099000908" },
        { from: "베리타스알파", title: "AI에 맡길 일 아는 관리자, 더 나은 대학 행정 만든다", date: "2026. 11. 3.", url: "https://www.veritas-a.com/news/articleView.html?idxno=634854" },
        { from: "중도일보", title: "부산대, AI 교육 실무자서 관리자까지 확대…40여 명 참여", date: "2026. 11. 3.", url: "https://www.joongdo.co.kr/web/view.php?key=20261103010000955" },
        { from: "인더뉴스", title: "부산대, 전국 대학 최초 실·과장 AI 에이전트 교육…관리자 40여 명 참여", date: "2026. 11. 3.", url: "https://inthenews.co.kr/news/article.html?no=93948" },
        { from: "이뉴스투데이", title: "부산대, 전국 대학 최초 실·과장급 ‘AI 에이전트’ 교육…대학 행정 혁신 가속화", date: "2026. 11. 3.", url: "https://www.enewstoday.co.kr/news/articleView.html?idxno=2488083" },
        { from: "더쎈뉴스", title: "부산대, 행정 실·과장 40여 명 AI 교육…업무용 프로그램 직접 제작", date: "2026. 11. 3.", url: "http://www.mhns.co.kr/news/articleView.html?idxno=767338" }
      ]
    },
    {
      id: "ax-policy",
      title: "AX 정책동향 분석",
      kind: "업무",
      category: "정책 연구",
      year: "2026",
      cover: "weeks",
      coverNote: "구슬 50개는 지금까지 낸 50주분",
      image: "",
      summary: "정부와 대학의 AI 정책을 매주 정리하는 분석보고",
      problem: "AI 정책과 사업 소식이 여러 기관에 흩어져 있어 대학에 필요한 내용을 가려내기 어려웠습니다.",
      work: "동료와 함께 한 주의 정책 발표를 살펴보고, 대학에 의미 있는 내용을 골라 정리합니다.",
      result: "2026년 1월부터 12월까지 매달 이어 왔고, 지금까지 50주분을 냈습니다.",
      link: ""
    },
    {
      id: "univ-compare",
      title: "동남권 대학 비교",
      kind: "업무",
      category: "정책 연구",
      year: "2024",
      cover: "pairs",
      coverNote: "점 22개는 비교한 대학, 선은 대학과 대학을 이은 것",
      image: "",
      summary: "부산·울산·경남 22개 대학의 학생, 취업, 연구를 견준 분석",
      problem: "지역 안에서 부산대가 맡은 역할과 강점을 판단할 기초 자료가 필요했습니다.",
      work: "여러 부서의 자료를 모아 전공 계열별 재학생과 취업 현황, 논문 키워드를 분석하고 시각화했습니다.",
      result: "학사, 취업, 연구를 아우르는 비교 자료를 만들어 대학 정책을 논의할 기초 자료로 제공했습니다.",
      link: ""
    },
    {
      id: "univ-panel",
      shot: "images/univ-panel.webp",
      shotAlt: "시도별 대학 수를 지도와 표로 보여 주는 대학 패널 데이터 현황판",
      title: "대학 패널 데이터",
      kind: "개인",
      category: "데이터 분석",
      year: "2026",
      cover: "panel",
      coverNote: "고리 11개는 2015~2025년, 점 2,049개는 대학별 관측치",
      image: "",
      summary: "전국 4년제 대학 11년 자료를 살펴보는 박사논문 데이터 현황판",
      problem: "연도마다 나뉜 대학 통계를 하나로 이어, 빠진 값과 표본 구성을 확인해야 했습니다.",
      work: "2015년부터 2025년까지의 대학 현황지표를 결합하고 정제해 지도와 차트로 볼 수 있게 만들었습니다.",
      result: "190개 대학, 2,049개 대학-연도 관측치를 한 화면에서 점검합니다.",
      link: "https://jyseok0311.github.io/univ-panel-dashboard/"
    },
    {
      id: "busan-cctv",
      shot: "images/busan-cctv.webp",
      shotAlt: "부산 시내 도로 CCTV 아홉 곳을 격자로 띄운 화면",
      title: "부산 CCTV 멀티뷰",
      kind: "개인",
      category: "웹 서비스",
      year: "2026",
      cover: "cctv",
      coverNote: "실제 위치. 점은 일반 CCTV 355곳, 기둥은 스마트교차로 138곳",
      image: "",
      summary: "부산시 공개 교통 CCTV를 여러 대 동시에 보는 웹앱",
      problem: "기존 사이트에서는 CCTV를 한 번에 하나씩만 볼 수 있었습니다.",
      work: "부산시가 공개하는 영상을 격자로 띄우고, 사고와 공사 알림, 지도, 주차장 정보를 함께 보여 주도록 만들었습니다.",
      result: "일반 CCTV 355곳과 스마트교차로 138곳을 한 화면에서 골라 볼 수 있습니다.",
      link: "https://jyseok0311.github.io/busan-cctv-multiview/"
    },
    {
      id: "online-pnu",
      shot: "images/online-pnu.webp",
      shotAlt: "3D로 만든 부산대학교 정문 앞 길",
      title: "온라인 부산대",
      kind: "개인",
      category: "웹 서비스",
      year: "2026",
      cover: "campus",
      coverNote: "실제 땅 높이와 건물 140동. 지도 자료 © OpenStreetMap",
      image: "",
      summary: "브라우저에서 걸어 다니는 부산대 장전캠퍼스 3D 지도",
      problem: "캠퍼스에 와 보지 않은 사람도 건물과 길, 지형을 직접 걷듯 볼 수 있는 화면을 만들고 싶었습니다.",
      work: "공개 지도와 지형 고도 자료로 캠퍼스와 금정산을 3D로 옮기고, 날씨와 식단, 공지를 연결했습니다.",
      result: "설치 없이 웹 주소로 바로 들어갈 수 있게 공개했습니다.",
      link: "https://online-pnu.vercel.app"
    }
  ],

  career: [
    { period: "2026년", title: "부산대학교 AX·정보화혁신본부", detail: "전임연구원. AI 교육과 정책동향 분석" },
    { period: "2024~2025년", title: "부산대학교 미래정책실", detail: "대학 조직, 지역 대학 비교, 고등교육 정책 연구" },
    { period: "박사과정", title: "부산대학교 대학원 공공정책학", detail: "전국 4년제 대학의 효율성과 성과 격차 연구" }
  ],

  // 연구 주제.
  // title에 논문 제목, url에 논문 주소를 넣으세요. 링크가 걸립니다.
  posts: [
    { title: "대학의 효율성과 성과 격차", topic: "고등교육", date: "박사논문 진행 중", summary: "11년 치 전국 대학 자료로 격차가 생기는 까닭을 살핍니다.", url: "" },
    { title: "새 기술과 시험의 공정성", topic: "AI 정책", date: "논문 준비 중", summary: "웨어러블 기기와 생성형 AI에 제도가 어떻게 대응할지 다룹니다.", url: "" },
    { title: "생성형 AI와 영상 제도", topic: "AI 정책", date: "논문 준비 중", summary: "AI로 만든 영상물을 기존 제도가 어떻게 다루는지 살핍니다.", url: "" },
    { title: "대학 재정과 정보화", topic: "대학 재정", date: "논문 준비 중", summary: "공개된 예산 자료로 대학의 정보화 투자를 분석합니다.", url: "" }
  ]
};
