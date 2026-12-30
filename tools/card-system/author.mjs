/* 흥양기 카드 체계 — 사람이 쓰는 원본. 숫자·이름을 고치려면 여기만 만진다. */
/* 특성: 카드번호 이름 종류 값 ('-' 는 이미 손으로 지은 이름을 쓴다) */
export const TRAITS=`
C001 첫 어귀|first|40
C002 먼저 보는 새|gauge|18
C003 왼새끼 꼬임|firm|45
C004 붉은 흙 냄새|dot|45
C005 첫새벽|heal|14
C006 재 속의 불씨|late|18
C007 가득 찬 쌀독|lowD|26
C008 오르는 김|regen|3
C009 줄지 않는 항아리|killG|28
C010 사백 년의 나이테|regen|4
C011 부엌 단속|crit|10
C012 밟고 선 땅|kinD|6
C013 닫힌 빗장|first|45
C014 뒷간 그림자|crit|12
C015 문간의 아이|gauge|16
C016 앞장선 꽹과리|early|14
C017 백 년의 돌|lowD|28
C018 -|heal|15
C019 숨은 지름길|early|15
C020 대신 여는 손|thorn|16
C021 제 발로 든 복|killG|30
C022 말 없는 인내|thorn|18
C023 바람의 기척|gauge|20
C024 이름 올린 등잔|heal|16
C025 천 년의 복숭아|downG|28
C026 정월 지신밟기|basic|14
C027 부릅뜬 눈|boss|14
C028 치마폭의 흙|basic|15
C029 높은 자리|kinD|7
C030 이어진 탯줄|heal|17
C031 산의 주인|boss|16
C032 호랑이 곁|thorn|17
C033 등 뒤의 어른들|kin|5
C034 복과 수명|regen|4
C035 닫힌 다섯 방위|first|45
C036 첫 별|crit|14
C037 마르지 않는 곳간|heal|18
C038 -|boss|14
C039 여덟 봉우리|rate|5
C040 기다림|late|22
C041 이름 없는 떼|kin|5
C042 겹겹의 껍질|first|42
C043 놓지 않는 뻘|basic|12
C044 다문 입|lowD|28
C045 -|gauge|18
C046 따로 노는 다리|crit|11
C047 미끄러운 돌|dot|45
C048 들물 날물|rate|4
C049 매운 꼬리|crit|12
C050 가려진 뱃길|first|42
C051 만선의 소식|gauge|18
C052 어지러운 불|rate|5
C053 씨름 자랑|basic|15
C054 바다의 상차림|heal|14
C055 뱃머리|early|14
C056 첫술|regen|3
C057 가라앉은 무게|firm|50
C058 촘촘한 그물코|killG|30
C059 젖은 손|lowA|22
C060 -|heal|15
C061 천 년의 기다림|late|24
C062 거꾸로 젓는 노|disad|60
C063 건져 올린 끈|downG|28
C064 사흘 장|killG|30
C065 첫 미역국|heal|16
C066 화살통|crit|14
C067 느린 숨|regen|4
C068 젖지 않는 옷|dot|50
C069 얕아 보이는 물|rate|5
C070 마지막 한 숨|lowA|24
C071 -|kin|5
C072 -|killG|28
C073 적힌 부름|gauge|18
C074 봄이 오는 쪽|early|15
C075 -|heal|18
C076 걷어 올린 치마|disad|65
C077 용바위의 발톱 자국|boss|18
C078 네 바다의 물|kin|6
C079 먹구름|lowA|24
C080 발사대의 안개|first|46
C081 백 년의 서운함|late|18
C082 빈 밥그릇|lowA|22
C083 얇은 종이 몸|downG|26
C084 따라 들어온 것|dot|45
C085 노잣돈 한 닢|gauge|17
C086 부러진 팔|thorn|17
C087 막다른 골목|basic|13
C088 없는 얼굴|first|46
C089 길어지는 울음|late|17
C090 맞춘 발|kinD|6
C091 자라는 한|lowA|24
C092 세 번째 부름|downG|28
C093 꺼지지 않는 심지|firm|45
C094 닦은 놋쇠|thorn|17
C095 푸는 칼|disad|60
C096 돌아본 집|late|18
C097 아이의 흰 옷|first|40
C098 묻은 자국|dot|50
C099 두 세상의 문턱|firm|50
C100 잊게 하는 향|regen|4
C101 -|boss|16
C102 두 번째 대접|rate|5
C103 못다 한 송사|lowA|24
C104 오래 남는 것|late|22
C105 쉬지 않는 붓|rate|5
C106 묻지 않는 창|crit|13
C107 끊기지 않는 고리|firm|50
C108 맨발|disad|65
C109 살아서 다녀온 길|firm|55
C110 돌아선 문|lowD|28
C111 맑은 향물|heal|17
C112 떨리지 않는 손|downG|30
C113 첫 이레|early|15
C114 훔친 것의 무게|killG|30
C115 얼어붙은 대답|dot|55
C116 돌아오지 않은 딸|heal|20
C117 흐려지지 않는 거울|thorn|20
C118 정해진 줄|crit|15
C119 멈추지 않는 수레|regen|5
C120 형의 몫|kin|6
C121 -|rate|6
C122 남은 죄|late|24
C123 봐주지 않음|thorn|19
C124 -|boss|17
C125 열 사람의 자리|kin|6`;

const on=(...actions)=>({trigger:'on_cast',actions}),st=(...actions)=>({trigger:'battle_start',actions});
const dmg=(coef,target='enemy_one')=>({op:'dmg',coef,target}),stat=(s,pct,turns,target)=>({op:'stat',stat:s,pct,turns,target});
const lead=(text,...ops)=>({text,ops}),ls=(s,pct,filter='all')=>({op:'stat',stat:s,pct,filter});
/* 데이터베이스와 다른 이름으로 살아 있는 15장 — 새로 지은 구성 */
export const KITS={
C009:{spd:-6,skill:'재복 모으기',type:'special',rate:11,coef:1.05,desc:'모아 둔 재복을 풀어 다음 차례를 당겨온다',unique:'집안의 업을 담는다',text:'항아리가 비면 집도 빈다.',effects:[st(stat('dp',10,3,'party')),on({op:'heal',coef:1,target:'party'},{op:'gauge',pct:10,target:'party'})],leader:lead('살림의 밑천',ls('hp',7)),flavor:'뚜껑을 열어 본 사람은 없다. 열면 나간다고 했다'},
C023:{spd:11,skill:'풍경 울림',type:'debuff',rate:12,coef:1,desc:'처마 끝 소리가 앞의 손을 머뭇거리게 한다',unique:'바람보다 먼저 운다',text:'바람이 오기 전에 소리가 먼저 온다.',effects:[st({op:'gauge',pct:12,target:'party'},stat('eva',8,2,'party')),on(stat('ap',-10,2,'enemy_all'))],leader:lead('먼저 듣는 귀',{op:'first_strike',pct:9}),flavor:'바람이 없는 날에도 한 번은 운다. 누가 지나간 것이다'},
C032:{spd:-9,skill:'산문 지키기',type:'counter',rate:12,coef:1.3,desc:'산문을 막아서서 밀고 들어온 하나를 돌려세운다',unique:'호랑이와 함께 선다',text:'할배가 앉으면 호랑이가 엎드린다.',effects:[st({op:'taunt',turns:2},{op:'reflect',pct:22,turns:4}),on(dmg(1.6),stat('dp',18,3,'self'))],leader:lead('산의 어른',ls('dp',14,'당')),flavor:'나무 한 짐을 내려놓게 하고 이름을 물었다. 그게 통행세였다'},
C051:{spd:7,skill:'만선의 깃발',type:'buff',rate:12,coef:0,desc:'깃발이 오르면 당 전체의 어깨에 힘이 실린다',unique:'바람을 읽는 깃',text:'깃이 서쪽으로 누우면 배를 돌린다.',effects:[st(stat('ap',10,4,'party'),{op:'explore',pct:12,field:'엽전'})],leader:lead('돌아오는 배',ls('ap',8)),flavor:'빈 배로 돌아올 때는 올리지 않는다. 그래서 다들 깃발부터 본다'},
C057:{spd:-11,skill:'해저 고정',type:'seal',rate:11,coef:1,desc:'사슬을 내려 앞의 발을 바닥에 묶는다',unique:'가라앉은 닻',text:'닻이 닿으면 배가 멈춘다.',effects:[on({op:'gauge',pct:-22,target:'enemy_all'},stat('dp',20,3,'self')),st({op:'taunt',turns:2})],leader:lead('움직이지 않는 배',ls('dp',10,'물')),flavor:'배는 떠났는데 닻만 남았다. 아직 붙들고 있다'},
C068:{spd:3,skill:'용궁의 물약',type:'heal',rate:13,coef:1.3,desc:'용궁에서 가져온 약이 가장 다친 하나를 재운다',unique:'비단 물결',text:'비단을 펼치면 물이 잔잔해진다.',effects:[on({op:'heal',coef:1.1,target:'party'},{op:'cleanse',count:1,target:'party'})],leader:lead('용궁의 시중',ls('heal_up',14)),flavor:'뭍으로 심부름을 나왔다가 물때를 놓쳤다. 벌써 여러 해다'},
C070:{spd:10,skill:'숨비소리',type:'single',rate:11,coef:1.6,desc:'참았던 숨을 터뜨리며 하나를 찌른다',unique:'물숨의 경계',text:'숨이 끝나는 자리에서 손이 닿는다.',effects:[on(dmg(2.1),{op:'gauge',pct:22,target:'self'}),{trigger:'hp_below',hp:40,actions:[stat('ap',18,3,'self')]}],leader:lead('깊은 물질',ls('crit',9)),flavor:'하나만 더 따고 올라가려 했다. 바다에서는 그 하나가 값이 크다'},
C092:{spd:4,skill:'혼 부르기',type:'summon',rate:11,coef:1,desc:'이름을 불러 당의 등을 떠민다',unique:'세 번 부른 이름',text:'세 번 불러 돌아보지 않으면 보내야 한다.',effects:[{trigger:'on_ally_death',actions:[{op:'revive',hp_pct:32,count:1,target:'ally_one'}]},on({op:'gauge',pct:12,target:'party'})],leader:lead('지붕 위의 부름',{op:'revive_hp',pct:12}),flavor:'지붕에 올라 옷을 흔들며 불렀다. 돌아본 것은 다른 사람이었다'},
C099:{spd:-10,skill:'문 닫기',type:'counter',rate:12,coef:1.25,desc:'문을 닫아 매를 막고 문틈으로 하나를 민다',unique:'이승과 저승 사이',text:'열리면 두 세상이 섞인다.',effects:[st({op:'shield',coef:.26,target:'party'}),on({op:'seal',turns:2,chance:40,target:'enemy_all'},stat('dp',16,3,'self'))],leader:lead('닫힌 문',ls('dp',13,'저승')),flavor:'안에서 두드리는 소리가 난다. 어느 쪽이 안인지는 모른다'},
C100:{spd:-3,skill:'망각의 향',type:'debuff',rate:12,coef:1,desc:'향이 번져 앞이 무엇을 하려던지 잊는다',unique:'강 건너 핀 꽃',text:'꽃이 필 때 잎은 없다.',effects:[on(stat('ap',-16,2,'enemy_all'),{op:'regen',coef:.12,turns:3,target:'party'})],leader:lead('피안의 향',ls('rate',-9,'enemy')),flavor:'강 건너에서만 핀다. 꺾어 온 사람의 말은 아무도 믿지 않았다'},
C103:{spd:7,skill:'판결봉',type:'single',rate:11,coef:1.6,desc:'굳은 봉을 내려 하나의 죄를 묻는다',unique:'원통한 송사',text:'아무도 들어 주지 않은 사정이 아직 남았다.',effects:[st({op:'stack',stat:'ap',pct:7,max_stack:4,target:'self'}),on(dmg(1.9),{op:'mark',amp:14,turns:2,target:'enemy_one'})],leader:lead('다시 여는 송사',ls('ap',11,'저승')),flavor:'부임 첫날 밤마다 찾아왔다. 사또가 셋 바뀌고서야 말을 들었다'},
C107:{spd:-8,skill:'결박',type:'seal',rate:12,coef:1,desc:'사슬이 감겨 앞의 팔과 걸음을 함께 묶는다',unique:'도망칠 수 없는 사슬',text:'당길수록 조인다.',effects:[on({op:'stun',turns:1,chance:55,target:'enemy_one'},stat('spd',-14,3,'enemy_all')),st({op:'taunt',turns:2})],leader:lead('조이는 사슬',ls('spd',-10,'enemy')),flavor:'사슬은 스스로 줄어든다. 옥졸은 그저 한쪽 끝을 쥐고 있다'},
C110:{spd:-10,skill:'귀문 수비',type:'counter',rate:12,coef:1.35,desc:'문을 등지고 받아낸 뒤 하나를 되밀친다',unique:'돌아갈 문을 닫는다',text:'들어온 문으로는 나갈 수 없다.',effects:[st({op:'reflect',pct:26,turns:4},{op:'taunt',turns:3}),on(stat('dp',20,3,'party'))],leader:lead('문을 지키는 자',ls('dp',16,'탱커')),flavor:'나가겠다는 이에게 늘 같은 것을 묻는다. 무엇을 두고 왔느냐고'},
C111:{spd:0,skill:'씻김굿',type:'revive',rate:12,coef:.9,desc:'향물로 씻어 쓰러진 하나를 다시 세운다',unique:'남은 한을 씻는다',text:'쑥물, 향물, 맑은 물. 세 번 씻는다.',effects:[on({op:'heal',coef:1.3,target:'party'},{op:'cleanse',count:2,target:'party'},stat('ap',8,3,'party'))],leader:lead('씻김의 손',ls('heal_up',18)),flavor:'빗자루에 물을 적셔 쓸어내린다. 산 사람의 등을 쓸듯이'},
C125:{spd:2,skill:'십왕심판',type:'aoe',rate:10,coef:1.5,desc:'열 자리에서 동시에 붓이 내려와 앞을 고루 묻는다',unique:'열 왕의 판결',text:'열 번 묻고 한 번 정한다.',effects:[on(dmg(1.35,'enemy_all'),{op:'execute',hp_below:18,chance:45},stat('dp',-12,2,'enemy_all'))],leader:lead('열 개의 자리',ls('ap',12,'저승'),ls('resist',8)),flavor:'이레마다 한 사람씩 일곱. 백 일과 한 해와 세 해에 하나씩. 그래서 열이다'}};

/* 인연: 함께 편성하면 켜진다. [이름, 뜻, 카드, 능력, 2장·3장·4장 값] */
export const BONDS=[
['마을 어귀','길목을 지키는 것들','C001 C002 C003 C004 C017 C027 C086','dp',[8,14,20]],
['집안 살림','한 지붕 아래의 신들','C005 C006 C007 C008 C009 C011 C012 C013 C014 C015 C021 C029','hp',[7,12,18]],
['당산 식구','당집을 드나드는 이들','C010 C016 C020 C023 C035 C033','ap',[7,12,17]],
['산을 여는 이들','팔영산 자락의 주인들','C019 C025 C031 C032 C039 C022','ap',[7,12,17]],
['창세의 손','세상을 빚은 손길','C028 C038 C026 C076 C120','ap',[8,14,20]],
['명을 잇는 별','수명과 복을 쥔 신들','C024 C030 C034 C036 C037 C065','heal_up',[12,20,28]],
['오래된 돌부처','기다리는 얼굴들','C018 C022 C040','dp',[10,18,18]],
['여자만 갯벌','물이 빠지면 나오는 것들','C041 C042 C043 C044 C046 C047 C048 C049 C071 C089','spd',[4,6,9]],
['뱃사람의 바다','배와 그물과 바람','C050 C051 C055 C056 C057 C058 C064 C080 C045','spd',[4,6,9]],
['밤의 불놀이','어둠에 뜨는 빛','C052 C053 C093 C088 C087','crit',[5,8,12]],
['바다에 남은 넋','뭍으로 못 돌아온 이들','C059 C060 C063 C070 C069 C054 C081','ap',[7,12,17]],
['용궁의 부름','물 아래 관청','C062 C067 C068 C073 C075 C078','heal_up',[12,20,28]],
['승천하는 것들','하늘로 오르는 길','C061 C074 C077 C079 C066','ap',[8,14,20]],
['상갓집 마당','보내는 날의 풍경','C083 C084 C085 C089 C090 C096 C097 C092','dp',[8,14,20]],
['풀지 못한 한','이름을 불러 줄 이를 기다린다','C081 C082 C091 C098 C102 C103 C104','ap',[7,12,17]],
['씻김 한 판','한 굿에 놓이는 것들','C005 C083 C085 C095 C094 C111 C112 C116 C008 C100','heal_up',[12,20,28]],
['저승길 차사','데리러 오는 이들','C101 C109 C072 C093 C073 C105','spd',[4,6,9]],
['저승의 옥졸','문과 사슬과 칼산','C099 C106 C107 C108 C110','dp',[8,14,20]],
['열 명의 왕','이레마다 하나씩','C113 C114 C115 C121 C117 C122 C118 C123 C124 C119 C125','ap',[7,12,18]]];

/* 한 카드 안에서 겹치던 이름을 갈라 준다: [리더 효과, 고유 스킬(필요할 때만)] */
export const RENAME=Object.fromEntries(`
C006 불씨를 남긴다|꺼지지 않는 아궁이
C016 길을 트는 풍물
C020 당집 앞자리
C021 재복이 붙는 집
C022 돌 앞에 선 이들
C024 일곱 등잔
C025 복숭아 향
C026 땅을 밟는다|정월의 큰 밟기
C027 아래를 맡은 눈
C029 한 지붕
C031 산군의 걸음
C033 조상이 온다|부르면 오는 이들
C034 이어지는 명줄
C035 오방의 기둥
C036 북두의 셈법
C037 열린 곳간
C039 봉우리 진영|물에 비친 여덟 봉우리
C040 기다린 사람들
C046 여덟 갈래|한꺼번에 뻗는 다리
C054 바다에 올린 상
C056 나눠 먹는 밥|바다에 던진 첫술
C062 앞선 물길
C063 뭍에서 당기는 손
C064 사흘의 흥정
C065 산모의 상
C066 별상의 행차
C067 등 뒤의 자리|천 년의 등
C069 홀린 물결
C073 거절 못 할 부름
C074 봄을 몰고|동쪽이 열린다
C076 딸 여덟의 어머니
C077 용오름|용바위를 박차고
C078 네 왕의 깃발|사해의 회합
C079 검은 하늘|배를 삼키는 바람
C080 안개 속의 발걸음|로켓도 가린 안개
C084 부정이 든다|따라온 상문살
C085 노잣돈|길 위에 뿌린 돈
C086 세워 둔 사람|대살을 막는다
C089 번지는 울음
C090 앞소리가 죽으면|어이 넘차 어이
C091 나누지 못한 말
C093 앞서가는 불빛
C095 풀리는 매듭
C096 사흘의 무게|제 집을 돌아보는 날
C097 때리지 못하는 아이
C098 번지는 액
C104 오래된 원한
C106 옥졸의 대열
C108 칼산의 길잡이
C109 살아 있는 차사
C112 다시 세우는 굿|넋이 올라온다
C113 첫 번째 문|칼이 이룬 산
C114 세 갈래 나루|건너면 못 오는 강
C115 얼음 위의 문초|얼음 지옥
C116 버려진 딸의 길
C117 거울 앞의 자리|죄가 비치는 거울
C118 정해진 이름들
C119 열 번째 문
C120 형의 나라|무릎 꿇는 저승
C122 여섯 번째 심문|남은 죄를 무는 뱀
C123 공평한 자리|봐주지 않는 쇠평상`.trim().split('\n').map(l=>[l.slice(0,4),l.slice(5).split('|')]));
