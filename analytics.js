(() => {
  'use strict';
  // 우연도섬 랜딩 통계 (GA4).
  // 바뀐 점: 처음 온 사람에게는 화면 아래에 안내를 한 번 보여 주고, 끄지 않으면 익명 통계를 기록해요.
  // 브라우저의 '추적 거부(GPC)'를 켠 사람은 처음부터 기록하지 않아요.
  const id = 'G-HZTHWYQC8Y', disabled = 'ga-disable-' + id;
  const key = 'uyeondo-ga4-preference-v1';
  const panel = document.getElementById('analyticsPrivacy');
  if (!panel) return;
  const allow = document.getElementById('analyticsAllow');
  const decline = document.getElementById('analyticsDecline');
  const label = document.getElementById('analyticsChoice');
  const notice = document.getElementById('analyticsNotice');
  const noticeOk = document.getElementById('analyticsNoticeOk');
  const noticeOff = document.getElementById('analyticsNoticeOff');
  const privacySignal = navigator.globalPrivacyControl === true;
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch {}
  if (privacySignal) choice = 'no';
  const allowed = () => choice === 'yes' || (choice === null && !privacySignal);
  window[disabled] = !allowed();

  const page = new URL('/', location.origin);
  // 알려진 채널 이름만 넘겨요. 초대 코드나 임의의 주소 값은 넘기지 않아요.
  const params = new URLSearchParams(location.search);
  const source = params.get('utm_source')?.toLowerCase();
  const channels = ['threads', 'instagram', 'kakao', 'discord', 'daangn', 'community', 'friends'];
  if (channels.includes(source)) page.searchParams.set('utm_source', source);
  let referrer = '';
  try {
    const ref = new URL(document.referrer);
    if (ref.protocol === 'https:') referrer = ref.origin + '/';
  } catch {}
  const shared = { page_location: page.href, page_referrer: referrer, site_surface: 'welcome', send_to: id };

  // 체험 페이지로 넘어갈 때도 어느 채널에서 왔는지 이어 줘요.
  if (channels.includes(source)) {
    for (const link of document.querySelectorAll('a.enter')) {
      const url = new URL(link.href);
      url.searchParams.set('utm_source', source);
      link.href = url.href;
    }
  }

  function tag() { (window.dataLayer ||= []).push(arguments); }
  function record(name, params) {
    if (allowed() && loaded) tag('event', name, { ...shared, ...params });
  }
  function load() {
    if (loaded) return;
    loaded = true;
    tag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    tag('js', new Date());
    tag('config', id, { ...shared, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: 'none' });
    record('page_view');
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function update() {
    label.textContent = allowed() ? '현재: 기록함' : '현재: 사용 안 함';
    allow.hidden = privacySignal;
    allow.setAttribute('aria-pressed', String(allowed()));
    decline.setAttribute('aria-pressed', String(!allowed()));
  }
  function choose(value) {
    choice = privacySignal ? 'no' : value;
    window[disabled] = !allowed();
    try { localStorage.setItem(key, choice); } catch {}
    if (allowed()) load();
    else for (const cookie of ['_ga', '_ga_' + id.slice(2)]) document.cookie = cookie + '=; Max-Age=0; Path=/; SameSite=Lax';
    if (notice) notice.hidden = true;
    update();
    panel.open = false;
  }
  allow.addEventListener('click', () => choose('yes'));
  decline.addEventListener('click', () => choose('no'));
  noticeOk?.addEventListener('click', () => choose('yes'));
  noticeOff?.addEventListener('click', () => choose('no'));
  update();
  if (allowed()) load();
  if (notice && choice === null && !privacySignal) notice.hidden = false;

  for (const link of document.querySelectorAll('a.enter')) {
    link.addEventListener('click', () => record('camp_cta_click', { position: link.closest('.questions') ? 'bottom' : 'top' }));
  }

  // 구글 폼 응답용 링크를 아래 따옴표 안에 붙여넣으면 설문 버튼이 나타나요.
  const SURVEY_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdtoqoRa282NLvhrRNYkUYMrWVkXMwwVbVQSnGNKp-SUSUBSQ/viewform';
  if (SURVEY_URL.startsWith('https://')) {
    for (const link of document.querySelectorAll('a.survey')) {
      link.href = SURVEY_URL;
      link.hidden = false;
      link.addEventListener('click', () => record('survey_click', { position: link.closest('.questions') ? 'bottom' : 'top' }));
    }
  }
})();
