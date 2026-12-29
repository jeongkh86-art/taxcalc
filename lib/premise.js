/* 기본 전제(계산기 공통) : 이 파일 한 곳의 값을 바꾸면 전 계산기 기본값과 적용 전제 문구 변경
   rentPct  : 임대료 미입력 시 연 임대료 = 시가(취득 명의 비교는 매입가) × 이 비율(%). 상가, 토지. 0원 입력 시 0원
   loanRate : 대출 이자율 기본값(연 %)
   kidPay   : 자녀 총급여 미입력 시 금액(원). 과세표준 = 총급여 - 근로소득공제 - 본인 기본공제 150만원
   spouse   : 배우자 유무 기본값 'y' 있음, 'n' 없음
   bizShare : 가업 주식 상속인 'kid' = 가업상속인(자녀) 전부 상속, 배우자는 가업 주식 외 재산 상속 / 'legal' = 배우자 법정상속분에 가업 주식 포함
   inhInst  : 상속세 연부연납 가산금의 세액 합계 포함 여부(절감 비교) true 포함, false 제외 */
window.TCPREM = { rentPct: 4, loanRate: 4.5, kidPay: 100000000, spouse: 'y', bizShare: 'kid', inhInst: true };
(function (P) {
  /* 자녀 근로소득 과세표준(소득세법 §47, §50) : 총급여 1억원 = 8,375만원 */
  P.kidBase = function (pay) {
    var w = pay == null ? P.kidPay : +pay, d;
    if (!(w > 0)) return 0;
    d = w <= 5e6 ? w * .7 : w <= 15e6 ? 35e5 + (w - 5e6) * .4 : w <= 45e6 ? 75e5 + (w - 15e6) * .15 : w <= 1e8 ? 12e6 + (w - 45e6) * .05 : 1475e4 + (w - 1e8) * .02;
    return Math.max(0, Math.round(w - Math.min(d, 2e7) - 15e5));
  };
  function won(v) { return !(v > 0) ? '0원' : v >= 1e8 && v % 1e8 === 0 ? (v / 1e8) + '억원' : Math.round(v / 1e4).toLocaleString('ko-KR') + '만원'; }
  /* 적용 전제 6항목 : 전 계산기 같은 순서, 같은 용어. o = { spouse:'y'|'n', spouseSet:배우자 직접 선택 여부, rent:연 임대료 입력액(원, 미입력 null), base:'시가'|'매입가', loanRate:이자율(%), kidPay:입력 총급여(원), inst:'sum'(합계 포함)|'side'(별도 표시), only:[키] } */
  P.rows = function (o) {
    o = o || {};
    var sp = o.spouse || P.spouse, r = [];
    r.push(['spouse', '배우자', sp === 'n' ? '없음' + (o.spouseSet === false ? '(기본값)' : '') + ', 배우자상속공제 미적용' : '있음' + (o.spouseSet === false ? '(기본값)' : '') + ', 배우자상속공제 적용']);
    r.push(['rent', '임대료', o.rent != null ? '연 ' + won(o.rent) + '(입력값)' : P.rentPct > 0 ? '미입력 시 ' + (o.base || '시가') + '의 연 ' + P.rentPct + '%(상가, 토지), 0원 입력 시 0원' : '미입력 시 0원']);
    r.push(['loan', '대출 이자율', '연 ' + (o.loanRate != null ? o.loanRate : P.loanRate) + '%']);
    r.push(['kid', '자녀 총급여', o.kidPay != null ? won(o.kidPay) + '(입력값)' : won(P.kidPay) + '(미입력 시)']);
    r.push(['biz', '가업 주식 분할', P.bizShare === 'legal' ? '배우자 법정상속분에 가업 주식 포함' : '가업 주식 전부 가업상속인 상속, 배우자는 가업 주식 외 재산 상속']);
    r.push(['inst', '연부연납 가산금', o.inst === 'side' ? '일시납부 기준, 가산금(상속세 10년) 별도 표시' : P.inhInst ? '상속세(최장 10년), 증여세분 합계 포함' : '증여세분만 합계 포함']);
    return o.only ? r.filter(function (x) { return o.only.indexOf(x[0]) >= 0; }) : r;
  };
  P.text = function (o) { return P.rows(o).map(function (x) { return x[1] + ' : ' + x[2]; }); };
})(window.TCPREM);
