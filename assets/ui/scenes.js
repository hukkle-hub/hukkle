/* 장면 설정. 화면 배치는 게임 코드에 두고, 바꿔 끼울 것(그림·글·색·문장)은 여기에 둔다.
   문장을 그림 파일로 바꾸려면 해당 격에 image:'assets/…png' 를 넣으면 svg 대신 그 그림이 쓰인다. */
window.HY_SCENES={
 cardGate:{
  art:'assets/codex/gate.webp',        // 첫 화면 주인공 그림 (세로 9:16)
  artPosition:'50% 0',                 // 그림의 어느 부분을 보일지
  focus:'52% 24%',                     // 등급을 고를 때 빨려 들어가는 지점 (눈 위치)
  title:'카드 도감',
  subtitle:'어느 격의 이야기를 펼칠까요?',
  allLabel:'전체 카드 목록',
  motes:14,                            // 떠오르는 불씨 수
  ring:"<circle cx=\"50\" cy=\"56\" r=\"39\" opacity=\".55\"/><path d=\"M50 4l4 13-4 6-4-6zM50 108l-4-13 4-6 4 6zM2 56l13-4 6 4-6 4zM98 56l-13 4-6-4 6-4z\" fill=\"currentColor\" stroke=\"none\"/>",
  grades:{
   잡귀:{color:'#dfe7f2',svg:"<path d=\"M50 24c10 13 3 18 11 24 5 3 8-2 7-8 9 9 12 19 8 28-4 10-14 16-26 16s-23-7-26-17c-3-12 4-20 11-27-1 8 2 12 7 12 9-3-4-15 8-28z\" fill=\"currentColor\"/><circle cx=\"50\" cy=\"68\" r=\"8\" fill=\"#0b1018\"/><circle cx=\"50\" cy=\"68\" r=\"3\" fill=\"currentColor\"/>"},
   하위신:{color:'#62e0c8',svg:"<path d=\"M50 26v12M38 44c0-8 24-8 24 0 0 12 5 19 9 24H29c4-5 9-12 9-24z\" fill=\"currentColor\"/><circle cx=\"50\" cy=\"76\" r=\"6\" fill=\"currentColor\"/><path d=\"M26 46c-6 8-6 18 0 26M74 46c6 8 6 18 0 26\"/>"},
   신령:{color:'#b794ff',svg:"<path d=\"M22 78l19-32 9 15 8-21 20 38z\" fill=\"currentColor\"/><path d=\"M50 22c8 7 8 16 0 22-8-6-8-15 0-22z\" fill=\"currentColor\"/><path d=\"M24 86h52\"/>"},
   상위신:{color:'#ff6672',svg:"<circle cx=\"50\" cy=\"55\" r=\"22\" stroke-width=\"5\"/><path d=\"M50 16l7 18-4 46-3 16-3-16-4-46z\" fill=\"currentColor\"/><path d=\"M34 40h32\"/>"},
   대신:{color:'#ffcc63',svg:"<circle cx=\"50\" cy=\"56\" r=\"17\" fill=\"currentColor\"/><path d=\"M56 43a15 15 0 1 0 8 24 18 18 0 0 1-8-24z\" fill=\"#0b1018\"/><path d=\"M50 26V14M50 98V86M20 56H8M92 56H80M29 35l-8-8M79 85l-8-8M29 77l-8 8M79 27l-8 8\"/><path d=\"M36 24l6 7 8-13 8 13 6-7-2 13H38z\" fill=\"currentColor\"/>"}
  }
 }
};
