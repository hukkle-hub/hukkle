/* 귀신 찾기: 이야기와 따로, 카드를 모으려고 바로 겨루는 곳. 바꿔 끼울 것은 모두 여기 있다.
   bg 지역 그림 · tone 저녁빛 · nodes[ id, 이름, 자리(그림의 너비·높이 비율), 그림, 한 줄, 여기 사는 귀신 ]
   앞 곳을 한 번 이기면 다음 곳의 등이 켜진다. star: 되풀이해 이겼을 때 오를 수 있는 별 */
window.HY_HUNTS={
 goheung:{name:'고흥읍', flow:'yeoja', bg:'bg-goheung', pos:46, tone:'brightness(.60) saturate(.85) hue-rotate(6deg)', nodes:[
  ['market','고흥시장',[.36,.515],'tour/market','장이 파한 자리다. 덮어 둔 천막이 혼자 들썩인다.','c012 c014 c020 c094 c092',2],
  ['jonsimdang','존심당 뒤뜰',[.63,.485],'tour/jonsimdang','옛 관아의 불은 꺼졌는데, 문서 넘기는 소리가 난다.','c103 c105 c097 c121 c122 c123 c124',4],
  ['honggyo','옥하리 홍교',[.50,.35],'tour/honggyo','둥근 다리를 건너면 이승이고, 물에 비친 다리를 건너면 저승이다.','c101 c110 c111 c090 c107 c100 c113 c114 c115',4]]},
 palyoung:{name:'팔영산', flow:'palyoung', bg:'bg-palyoung', pos:45, tone:'brightness(.60) saturate(.9) hue-rotate(8deg)', tall:true, nodes:[
  ['neunggasa','능가사 앞마당',[.17,.55],'travel/palyoung-2','산 아래 절 마당. 쓸어 놓은 마당에 작은 발자국이 있다.','c015 c018 c001 c005 c010',2],
  ['yuyeong','유영봉',[.125,.245],'travel/palyoung-4','첫째 봉우리. 바위에 앉아 아래를 내려다보는 이가 있다.','c019 c016 c002 c003 c007',2],
  ['seongju','성주봉',[.23,.236],'travel/palyoung-3','둘째 봉우리. 바위 문 앞을 누가 막아섰다.','c013 c017 c004 c006 c008',2],
  ['saenghwang','생황봉',[.33,.226],'clue/palyoung-2','셋째 봉우리. 바람이 가락처럼 한쪽으로만 분다.','c035 c099 c009 c091',3],
  ['saja','사자봉',[.435,.212],'travel/palyoung-saja','넷째 봉우리. 엎드린 바위가 숨을 쉰다.','c039 c021 c023',3],
  ['oro','오로봉',[.54,.216],'travel/palyoung-oro','다섯째 봉우리. 늙은 나무 다섯이 서로 다른 데를 본다.','c109 c025 c028 c095 c081 c084',3],
  ['duryu','두류봉',[.65,.222],'travel/palyoung-duryu','여섯째 봉우리. 쉬어 가던 구름이 내려오지 않는다.','c022 c027 c093 c096',3],
  ['chilseong','칠성봉',[.755,.232],'clue/palyoung-3','일곱째 봉우리. 별 하나가 손 닿을 데까지 내려왔다.','c024 c034 c083',4],
  ['jeokchwi','적취봉',[.86,.246],'travel/palyoung-jeokchwi','여덟째 봉우리. 여기까지 온 이는 모두 뒤를 한 번 돌아본다.','c029 c033 c102 c087',4]]},
 yeojaman:{name:'여자만', flow:'yeoja', bg:'bg-yeojaman', pos:50, tone:'brightness(.60) saturate(.9)', nodes:[
  ['getbeol','여자만 갯벌',[.36,.38],'clue/yeoja-2','물이 빠진 갯벌. 구멍마다 누가 숨을 참고 있다.','c052 c053 c070 c041 c043 c047',2],
  ['dukgil','여자만 둑길',[.68,.42],'travel/yeoja-3','둑길 끝에 널배가 하나 기대어 있다. 어제는 없던 것이다.','c060 c068 c056 c065 c086',3]]},
 nokdong:{name:'녹동항', flow:'nokdong', bg:'bg-nokdong', pos:50, tone:'brightness(.68) saturate(.95)', nodes:[
  ['garden','녹동 바다정원',[.27,.38],'travel/nokdong-4','붉은 다리 끝의 작은 섬. 나무 그림자가 하나 더 많다.','c059 c063 c051 c058',2],
  ['dawn','녹동항 새벽',[.56,.47],'clue/nokdong-2','어판장 불이 하나씩 꺼지는데, 하나는 꺼지지 않는다.','c055 c104 c106 c112 c082 c085',3],
  ['deungnyang','득량만 갯바위',[.76,.29],'clue/nokdong-3','노랫소리가 물 밑에서 올라온다. 듣고 나면 물이 얕아 보인다.','c071 c069 c073 c045',4]]},
 geogeum:{name:'거금도', flow:'geogeum', bg:'bg-geogeum', pos:50, tone:'brightness(.60) saturate(.85)', nodes:[
  ['under','거금대교 아래',[.36,.45],'travel/geogeum-4','다리 그림자 밑으로 노 젓는 소리가 지나간다.','c062 c072 c048',3],
  ['jeokdae','거금도 적대봉',[.60,.32],'clue/geogeum-2','봉화가 꺼진 지 오래인 봉우리에 불빛이 하나 있다.','c026 c044 c031 c042 c049',4]]},
 naro:{name:'나로도', flow:'naro', bg:'bg-naro', pos:50, tone:'brightness(.68) saturate(.95)', nodes:[
  ['port','나로도항',[.70,.40],'travel/naro-4','배가 다 들어왔는데, 흥정하는 소리가 그치지 않는다.','c064 c108 c057',2],
  ['yeompo','염포 몽돌밭',[.42,.46],'clue/naro-3','파도가 물러날 때마다 돌들이 한마디씩 한다.','c067 c061 c050 c089',3],
  ['haechang','해창만 들녘',[.24,.31],'travel/naro-1','바다였던 들이다. 밤이면 벼 사이로 물소리가 난다.','c054 c075 c030 c074 c046',4]]}
};
/* 한 번 이길 때마다 얻는 재료. 지역마다 하나씩 다르다 */
window.HY_HUNT_GAIN={goheung:'food',palyoung:'paper',yeojaman:'water',nokdong:'rope',geogeum:'food',naro:'rope'};
