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
 },
 bagScene:{                            // 인벤토리를 누르면 잠깐 보이는 장면
  art:'assets/scenes/bag-open.webp',
  focus:'55% 62%',
  text:'가방을 엽니다',
  ms:1150
 },
 mapScene:{                            // 지도를 누르면 이어지는 장면
  shots:[                              // 순서대로 보여 줄 그림. 빼거나 더해도 된다.
   {art:'assets/scenes/bag-open.webp', text:'가방을 열고',  focus:'55% 62%'},
   {art:'assets/scenes/map-read.webp', text:'길을 살핀다',  focus:'52% 30%'}
  ],
  shotMs:900,                          // 그림 한 장이 보이는 시간
  replay:'session',                    // 'session' = 접속 후 처음 한 번, 'always' = 누를 때마다
  map:'assets/scenes/map-goheung.webp', // 통계청 경계의 실제 해안선 위에 그린 지도
  mapRatio:[768,1376],
  hint:'가고 싶은 곳을 눌러 보세요',
  brush:'#b02c1c',                     // 고른 곳에 치는 붓 동그라미 색
  // 인물과 배경은 따로 된 그림을 겹쳐 보여 준다. 한쪽만 바꿔 끼울 수 있다.
  figure:{                             // 앞에 서는 인물 (배경 없는 그림, 표정마다 한 장)
   name:'아인',
   ratio:[620,1111],
   height:84,                          // 화면 높이에 대한 키(%)
   faces:{base:'assets/scenes/ain-base.webp', happy:'assets/scenes/ain-happy.webp', worry:'assets/scenes/ain-worry.webp'}
  },
  words:{                              // 고르는 말
   go:'같이 가자', hunt:'귀신을 찾으러 가자', huntAll:'귀신 찾기', other:'다른 곳 볼래', first:'알겠어, 여자만부터 가자', back:'지도로 돌아가기', bag:'가방부터 챙기자', party:'동행부터 고르자', next:'다음 이야기', more:'다른 데도 둘러보자', seen:'기록함'
  },
  typeMs:38,                           // 글자 하나가 나오는 시간
  // at 지도 위 실제 위치 [가로%, 세로%] · label 이름표를 비켜 놓는 거리 · bg 배경 그림 · focus 배경에서 보일 부분
  // stand 인물이 서는 가로 위치(%) · light 배경 빛에 맞춘 인물 색 보정
  // walk 보스전 없이 걸으며 기록하는 곳. spots 를 더하면 둘러볼 곳이 늘어난다. pics 는 그곳 그림(wide 전경, near 가까이), 문장 끝의 'near' 는 그 문장에서 펼칠 그림. reward 는 가방 물건 id 와 개수.
  // open 갈 수 있을 때 · locked 아직 못 갈 때 · done 기록을 다 모았을 때 · yes '같이 가자'에 대한 대답
  places:{
   yeojaman:{at:[81,30.5], label:[-3,0], bg:'assets/scenes/bg-yeojaman.webp', focus:'50% 50%', stand:50, light:'none',
    open:['base','여자만이에요. 갯벌 바람에 누가 우는 소리가 섞였다는 곳.'],
    done:['happy','여자만은 다 기록했어요. 그래도 한 번 더 걸어 볼까요?'], yes:'좋아요! 물 들어오기 전에 같이 도착해요.'},
   goheung:{at:[43,50.7], label:[0,0], bg:'assets/scenes/bg-goheung.webp', focus:'42% 50%', stand:50, light:'brightness(1.03)',
    open:['happy','고흥읍이에요. 유자 향이 여기까지 나네요. 오늘은 뭘 할까요?'],
    done:['happy','고흥읍은 구석구석 다 기록했어요. 그래도 볼 때마다 새롭죠?'],
    walk:{go:'읍내를 둘러보자', ask:['base','어디부터 가 볼까요?'], each:{paper:1}, all:{food:2},
     finish:['happy','읍내 기록을 다 모았어요! 길에서 먹을 주먹밥도 챙겼고요. 이제 어디든 갈 수 있겠어요.'],
     spots:[
      {name:'존심당과 아문', pics:{wide:'assets/scenes/tour/jonsimdang.webp', near:'assets/scenes/tour/amun.webp'}, focus:'18% 50%', lines:[['base','존심당이에요. 고흥의 옛 이름이 흥양이었는데, 그때 고을 수령이 일을 보던 관아 건물이래요.'],['happy','우리가 쓰는 기록 이름이 흥양기잖아요. 흥양이라는 이름이 바로 여기서 왔어요.','near']],
       choices:[['현판을 사진으로 남기자','happy','찍었어요. 처마 선까지 잘 나왔네요. 첫 장에 붙여 둘게요.','wide'],['문 앞에 잠깐 서 보자','base','조용하네요… 문턱이 닳은 걸 보면, 여기로 억울한 사연을 들고 온 사람이 참 많았나 봐요.']]},
      {name:'옥하리 홍교', pics:{wide:'assets/scenes/tour/honggyo.webp', near:'assets/scenes/tour/dragon.webp'}, focus:'50% 50%', lines:[['base','무지개처럼 둥근 돌다리예요. 조선 후기에 놓았고, 읍성에서 물이 드나들던 자리래요.'],['base','아래를 보면 용머리가 있어요. 물길을 지키라고 새겨 둔 거겠죠?','near']],
       choices:[['용머리를 자세히 보자','happy','눈이 살아 있는 것 같아요. 돌을 깎은 사람 마음이 보이네요.'],['물소리를 들어 보자','worry','방금… 물소리가 한 박자 늦게 들리지 않았어요? 수첩에 적어 둘게요. 여자만에서도 이런 말을 들었거든요.','wide']]},
      {name:'고흥시장', pics:{wide:'assets/scenes/tour/market.webp', near:'assets/scenes/tour/stall.webp'}, pan:{near:0}, focus:'84% 50%', lines:[['happy','시장이에요! 4일과 9일에 서는 장날이면 읍내가 꽉 찬대요. 유자에 마늘에 김까지, 고흥이 여기 다 있네요.'],['base','굿상에 올리는 쌀이나 과일도 원래는 다 이런 데서 장만했대요.','near']],
       choices:[['상인에게 옛이야기를 묻자','base','“밤에 갯가에서 이름 부르면 대답하지 마라.” 어릴 때 다들 그렇게 들었다고 하시네요. 잘 적어 뒀어요.','wide'],['유자 하나 사자','happy','향 좋다! 껍질은 가방에 넣어 둘래요. 비린내 나는 갯길에서 생각날 것 같아요.']]}
     ]}},
   nokdong:{at:[13.4,62.1], label:[7,-4.2], bg:'assets/scenes/bg-nokdong.webp', focus:'30% 50%', stand:56, light:'brightness(.86) saturate(.92)',
    open:['base','녹동항이에요. 밤이면 물 위에 없던 등불이 하나 더 켜진대요.'],
    locked:['worry','녹동항 밤바다는 아직 위험해요. 조금만 더 준비해요.'],
    done:['happy','녹동항 기록은 다 모았어요. 등불을 다시 보러 갈까요?'], yes:'네! 배 불이 다 켜지기 전에 가요.'},
   palyoung:{at:[72.6,50.2], label:[0,0], bg:'assets/scenes/bg-palyoung.webp', focus:'38% 50%', stand:56, light:'none',
    open:['base','팔영산이에요. 봉우리는 여덟인데, 그림자는 아홉이라는 말이 있어요.'],
    locked:['worry','팔영산은 아직 안 돼요. 안개 속에서 길을 잃으면 못 돌아와요.'],
    done:['happy','팔영산 기록은 다 모았어요. 다시 올라가 볼까요?'], yes:'좋아요! 제 손 놓치면 안 돼요.'},
   geogeum:{at:[19,72.6], label:[3,0], bg:'assets/scenes/bg-geogeum.webp', focus:'18% 50%', stand:64, light:'none',
    open:['base','거금도예요. 다리를 건널 때마다 섬이 하나씩 늘어난대요.'],
    locked:['worry','거금도요? 섬이 자꾸 늘어난대요… 지금은 못 가요.'],
    done:['happy','거금도 기록은 다 모았어요. 섬이 몇 개인지 다시 세어 볼까요?'], yes:'네! 다리부터 같이 세면서 가요.'},
   naro:{at:[86,72.6], label:[-1,0], bg:'assets/scenes/bg-naro.webp', focus:'50% 50%', stand:66, light:'brightness(.84) saturate(.86)',
    open:['base','나로도예요. 안개 속에 움직이지 않는 불빛이 있대요.'],
    locked:['worry','나로도 안개는 아직 감당하기 어려워요.'],
    done:['happy','나로도 기록은 다 모았어요. 안개가 걷혔는지 보러 갈까요?'], yes:'좋아요! 안개가 옅을 때 서둘러요.'},
   sorok:{at:[9,64.2], label:[2,3.4], bg:'assets/scenes/bg-sorok.webp', focus:'50% 50%', stand:60, light:'brightness(.97) saturate(.92)',
    open:['base','소록도는 이야기를 캐러 가는 곳이 아니에요. 조용히 기억하고 돌아와요.'],
    done:['base','소록도에서 본 것들, 잊지 않고 적어 뒀어요. 다시 걸어도 좋아요.'],
    practice:{go:'솔숲에서 손을 익히자', bg:'assets/scenes/bg-sorok.webp', ask:['base','할머니도 여기 솔숲에서 연습하셨대요. 소리 내지 말고, 손만 익혀요.'], done:['base','손끝이 조금 익은 것 같아요. 고맙습니다.']},
    walk:{go:'조용히 걷자', ask:['base','천천히 걸어요. 어디로 갈까요?'],
     finish:['base','여기서는 아무것도 가져가지 않을래요. 대신 오래 기억할게요.'],
     spots:[
      {name:'소록대교가 보이는 길', pics:{wide:'assets/scenes/tour/sorok-bridge.webp'}, focus:'50% 30%', lines:[['base','섬 모양이 어린 사슴을 닮아서 소록도래요. 2009년에 다리가 놓이기 전에는 배로만 오갈 수 있었어요.'],['base','육지가 저렇게 가까운데… 건너지 못하고 바라만 본 사람들이 있었어요.']],
       choices:[['잠시 바다를 보자','base','…네. 조금만 더 있다가 가요.']]},
      {name:'중앙공원', pics:{wide:'assets/scenes/tour/sorok-park.webp'}, focus:'20% 50%', lines:[['base','참 고운 공원이죠. 그런데 이 나무와 돌은, 일제강점기에 강제로 끌려 나온 한센병 환자들이 옮긴 거예요.'],['base','예쁘다는 말만 하고 지나가면 안 될 것 같아요.']],
       choices:[['고개를 숙이자','base','…고맙습니다. 그리고 잊지 않겠습니다.']]},
      {name:'한센병박물관', pics:{wide:'assets/scenes/tour/sorok-museum.webp'}, focus:'80% 50%', lines:[['base','이곳에서 살아온 분들의 물건과 말이 남아 있는 곳이에요. 지금도 섬에는 병원이 있고, 생활하시는 분들이 계세요.'],['base','사진보다 이름을 먼저 읽을게요.']],
       choices:[['남겨진 이름을 읽자','base','한 분 한 분 다 이름이 있었어요. 기록은 이러려고 하는 거겠죠.']]}
     ]}}
  },
  credit:'해안선: 통계청 통계지리정보서비스'
 }
};
