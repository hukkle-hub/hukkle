/* 키우기 재료. 이름·필요한 수·나오는 양은 모두 여기서 바꿔 끼운다.
   공통(지전·금줄·주먹밥) · 지역(그 지역을 돌아야 나옴) · 고유(그 귀신을 이겨야 나옴) · 희귀(신령 이상) · 레어(상위신·대신) */
window.HY_MAT = {
  region: {
    yeoja: { id: 'r_yeoja', name: '꼬막 껍데기', at: '여자만' }, nokdong: { id: 'r_nokdong', name: '파시 등불기름', at: '녹동항' },
    geogeum: { id: 'r_geogeum', name: '몽돌', at: '거금도' }, palyoung: { id: 'r_palyoung', name: '편백 가지', at: '팔영산' }, naro: { id: 'r_naro', name: '해무 이슬', at: '나로도' }
  },
  rare: { id: 'm_rare', name: '오색실', from: '지역 보스와 신령 이상의 귀신' },
  epic: { id: 'm_epic', name: '천신 방울', from: '지역 보스와 대신 현현' },
  own: '벅수 나뭇결|짐대 오리깃|왼새끼 한 타래|붉은 황토 덩이|새벽 샘물 사발|조왕 종지|성주 햅쌀|시루밑|업 비늘|당산 옹이|아궁이 불씨|터주 짚주저리|문배 그림|측신의 긴 머리카락|배냇저고리|꽹과리 채|서낭 돌|미륵 돌꽃|산지기 지팡이 옹이|시자의 등롱 심지|구렁이 허물|미륵 바위이끼|녹슨 풍경 추|칠성 등잔|산삼 잔뿌리|마당 밟은 흙|장군 벙거지 끈|마고의 치마돌|상량 묵서|삼신 실타래|호랑이 수염|산신 부채|신주 보자기|흰 고깔|오방기|북두 명주|제석 바랑|마고 베틀북|팔령 방울|미륵 연꽃|갯것 껍질|오랜 조가비|뻘 묻은 널조각|꼬막 진주|은빛 비늘|낙지 먹물|묵은 파래|물때 조약돌|간재미 꼬리|안개 방울|풍어 깃발 조각|푸른 불씨|도깨비 감투끈|갯제 쌀 한 줌|배서낭 헝겊|고사 시루떡|녹슨 닻고리|끊어진 그물코|젖은 짚신|해랑당 댕기|이무기 비늘|닳은 노|넋 광목|파시 저울추|돌미역 한 올|별상 철릭 끈|거북 등껍질 조각|산호 비녀|인어의 눈물 구슬|해녀 테왁|여의주 조각|나루 삿대|용궁 통부|청룡 비늘|해신당 부채|개양 나막신|용의 수염|사해 진주|흑룡 비늘|물결 유리알|몽달 총각 댕기|객귀 밥 바가지|넋전 종이|상문 삼베|묵은 지전 다발|허수아비 밀짚모자|골목 호롱|흰 알껍데기|곡비 수건|상여 요령|붉은 댕기 매듭|초혼 저고리|초롱 심지|청동 명두 조각|신칼 술|삼우 향로재|동자 상장|액막이 북어|귀문 빗장|마른 저승꽃잎|사자 갓끈|손님 배송 짚말|사또 인궤 열쇠|풀린 원한 매듭|판관 붓|야차 방망이 징|끊긴 쇠고리|무딘 칼날|적패지|저승문 열쇠|넋당석|신칼 지전술|진광 쇠패|초강 강물병|송제 얼음조각|바리공주 약수병|업경 조각|태산 돌저울|윤회 바퀴살|대별왕의 해조각|업칭 추|변성 명부 쪽|평등 먹줄|도시 풀무|시왕 탱화 조각'.split('|'),
  trade: 3, // 조각 몇 개로 고유 재료 하나를 바꾸는가
  gift: 6,  // 처음 한 번 지역마다 주는 수
  ownId: id => 'u_' + id,
  ownName(id) { return this.own[Number(id.slice(1)) - 1] || '넋 조각'; },
  /* kind: 'enhance'(n = 올린 정성 수) | 'evolve'(n = 오를 별). [{id,name,qty,how,lose}] — lose 는 진화에 실패해도 절반이 사라지는 것 */
  need(card, region, kind, n) {
    const R = this.region[region], out = [], add = (id, name, qty, how, lose) => qty && out.push({ id, name, qty, how, lose });
    const regional = q => add(R.id, R.name, q, `${R.at}에서 겨루면 나옵니다`, kind === 'evolve');
    if (kind === 'enhance') { regional(n < 6 ? 1 : 2); return out; }
    regional({ 2: 2, 3: 4, 4: 6, 5: 9, 6: 12 }[n]);
    add(this.ownId(card.id), this.ownName(card.id), { 2: 1, 3: 1, 4: 2, 5: 2, 6: 3 }[n], `${card.name.replace(/\(.*?\)/g, '')}에게 이기면 나옵니다`);
    if (['신령', '상위신', '대신'].includes(card.grade)) add(this.rare.id, this.rare.name, { 4: 1, 5: 2, 6: 3 }[n], `${this.rare.from}에게서 나옵니다`);
    if (['상위신', '대신'].includes(card.grade)) add(this.epic.id, this.epic.name, { 5: 1, 6: 2 }[n], `${this.epic.from}에서 나옵니다`);
    return out;
  },
  /* 겨루기에서 이겼을 때 나오는 것. { 재료 id: 수 } */
  drop({ region, card, grade, source }) {
    const out = {}, boss = source === 'region-boss', daesin = source === 'daily-daesin';
    if (this.region[region]) out[this.region[region].id] = boss ? 6 : 3;
    if (card) out[this.ownId(card)] = 1;
    if (boss || daesin || ['신령', '상위신', '대신'].includes(grade)) out[this.rare.id] = boss || daesin ? 2 : 1;
    if (boss || daesin) out[this.epic.id] = daesin ? 2 : 1;
    return out;
  },
  label(id) { return Object.values(this.region).find(r => r.id === id)?.name || (id === this.rare.id ? this.rare.name : id === this.epic.id ? this.epic.name : id.startsWith('u_') ? this.ownName(id.slice(2)) : id); }
};
