
const $ = selector => document.querySelector(selector);
const main = $('#main');
const language = $('#language');
const t = (...choices) => choices[Number(language.value)];
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const profiles = [
  {age:28,state:'Uttar Pradesh',gender:'FEMALE',category:'OBC',occupation:'FARMER',income:150000},
  {age:21,state:'Maharashtra',gender:'MALE',category:'GENERAL',occupation:'STUDENT',income:90000},
  {age:65,state:'Bihar',gender:'MALE',category:'GENERAL',occupation:'OTHER',income:80000}
];
const icons = [
  '<path d="M12 22v-9C12 6 17 3 22 3c0 7-4 10-10 10ZM12 17C5 17 2 13 2 7c6 0 10 4 10 10ZM5 22h14"/>',
  '<path d="M2 9 12 4l10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5m4-3v8"/>',
  '<path d="M12 20 4 12C-2 5 7 0 12 7c5-7 14-2 8 5Z M4 12h5l2-3 2 6 2-3h5"/>'
];
const states = ('Andaman and Nicobar Islands|Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chandigarh|Chhattisgarh|Dadra and Nagar Haveli and Daman and Diu|Delhi|Goa|Gujarat|Haryana|Himachal Pradesh|Jammu and Kashmir|Jharkhand|Karnataka|Kerala|Ladakh|Lakshadweep|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Puducherry|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal').split('|');
const options = {
  state:states, gender:['FEMALE','MALE','OTHER'], category:['GENERAL','OBC','SC','ST','EWS'],
  occupation:['FARMER','STUDENT','BUSINESS','SALARIED','OTHER'],
  community:['Unspecified','BUDDHIST','CHRISTIAN','JAIN','MUSLIM','SIKH','OTHER'], disabled:['No','Yes']
};
const labels = {age:'Age in years',occupation:'Occupation',state:'State or UT',income:'Annual family income (₹)',gender:'Gender',category:'Category',community:'Community (optional)',disabled:'Disability'};
const fields = Object.keys(labels);
const schemeDate = new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'});
let profile, matches, view, stage, step, page, search;
function reset() {
  profile = {community:'Unspecified',disabled:false};
  matches = [];
  step=0; page=0; search=''; view='yes';
  show('home');
}
function show(next) {
  stage = next;
  if (stage === 'home') home();
  else {
    const names = ['Profile','Review','Results'];
    const active = ['ask','review','results'].indexOf(stage);
    main.innerHTML = '<div class="steps">'+names.map((name,i)=>'<span class="'+(active===i?'active':'')+'">'+(i+1)+' · '+name+'</span>').join('')+
      '<button data-action="reset">Start over</button></div><div id="content"></div>';
    if (stage==='results') renderResults();
    else form();
  }
  window.scrollTo(0,0);
}
function home() {
  const personas = [t('Farmer','किसान','Kisan'),t('Student','विद्यार्थी','Student'),t('Senior citizen','वरिष्ठ नागरिक','Senior citizen')];
  main.innerHTML = `
    <section class="hero">
      <div class="tag">Interactive demo · ${schemes.length} sample schemes</div>
      <h1>${t('Find schemes<br><em>that fit you.</em>','अपनी ज़रूरत की<br><em>योजना खोजें।</em>','Aapki zaroorat,<br><em>aapki yojna.</em>')}</h1>
      <p>${t('Try a sample profile to explore benefits, see why schemes match and check the documents needed.','उदाहरण से जानें कि कौन सी योजना क्यों मिलती है और किन दस्तावेज़ों की ज़रूरत होगी।','Sample profile se benefits, matching rules aur documents dekhein.')}</p>
    </section>
    <div class="row heading">
      <div><h2>${t('Choose a sample profile','एक उदाहरण चुनें','Sample profile chunein')}</h2>
      <p>Use fictional details only. Everything runs in this tab.</p></div>
      <button class="primary" data-action="ask">${t('Build a profile','प्रोफ़ाइल बनाएँ','Profile banayein')} &nbsp; →</button>
    </div>
    <section class="grid">${profiles.map((p,i)=>`
      <button data-profile="${i}" class="card">
        <span class="icon i${i}"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg></span>
        <strong>${personas[i]}</strong>
        <span class="muted">${p.state} · Age ${p.age}<br>${money(p.income)} per year</span>
        <span class="row">${t('Try profile','प्रोफ़ाइल देखें','Profile dekhein')} <span class="arrow">→</span></span>
      </button>`).join('')}</section>`;
}
function control(key) {
  let value = profile[key] ?? '';
  if (key==='disabled') value = value?'Yes':'No';
  const control = options[key] ? `<select name="${key}" required><option value="">Select</option>${options[key].map(x=>`<option ${value===x?'selected':''}>${x}</option>`).join('')}</select>` :
    `<input name="${key}" required maxlength="24" autocomplete="off" inputmode="${key==='age'?'numeric':'text'}" value="${esc(value)}" placeholder="${key==='age'?'28':'1,50,000 or 1.5 lakh'}">`;
  return '<label>'+labels[key]+control+'</label>';
}
function form() {
  const review = stage==='review';
  const questions = [
    ['How old is the applicant?','आवेदक की उम्र क्या है?','Applicant ki age kya hai?'],
    ['What is their occupation?','वे क्या काम करते हैं?','Woh kya kaam karte hain?'],
    ['Where do they live?','वे कहाँ रहते हैं?','Woh kis state se hain?'],
    ['What is the annual family income?','परिवार की सालाना आय कितनी है?','Family ki saal ki income kitni hai?'],
    ['Select the applicant’s gender.','आवेदक का लिंग चुनें।','Applicant ka gender chunein.'],
    ['Which category applies?','श्रेणी चुनें।','Category chunein.'],
    ['Choose a sample community or skip it.','समुदाय चुनें या छोड़ दें।','Community select karein ya skip karein.'],
    ['Should the demo include disability support?','दिव्यांग सहायता शामिल करें?','Disability support include karein?']
  ];
  const prompt = review?t('Check the sample details. Change any field to try another scenario.','जानकारी जाँचें। नया उदाहरण देखने के लिए विवरण बदलें।','Details check karein. Scenario badalne ke liye edit karein.'):t(...questions[step]);
  $('#content').innerHTML = `<section class="panel">
    <div class="chathead"><h2>${review?t('Review profile','प्रोफ़ाइल जाँचें','Profile review'):'Yojna Setu'}</h2><span class="badge">${review?'Sample data':(step+1)+' of '+fields.length}</span></div>
    <div class="bubble">${prompt}</div>
    <form id="profile"><div class="${review?'fields':''}">${(review?fields:[fields[step]]).map(control).join('')}</div>
    <p class="error" role="alert"></p>
    <div class="row heading"><button type="button" data-action="back">← Back</button>
    <button class="primary">${review?t('Find matches','योजनाएँ खोजें','Matches dekhein'):t('Continue','आगे','Aage')} →</button></div>
    <small>Fictional profiles only. No ID, phone number or document upload needed.</small></form></section>`;
  $('#profile').onsubmit = submit;
}
function submit(event) {
  event.preventDefault();
  const draft = {...profile};
  for (const [key,value] of new FormData(event.target)) {
    function error(message) {
      $('.error').textContent = message;
      event.target.elements[key].focus();
    }
    if (key==='age' && (!/^\d{1,3}$/.test(value) || +value>120)) return error('Enter a whole age from 0 to 120.');
    if (key==='income' && parseIncome(value)===null) return error('Use a positive annual amount or 0. Try 150000 or 1.5 lakh.');
    draft[key] = key==='age'?+value:key==='income'?parseIncome(value):key==='disabled'?value==='Yes':value;
  }
  profile=draft;
  if (stage==='ask') {
    step++;
    show(step===fields.length?'review':'ask');
    return;
  }
  matches = schemes.map((scheme,index)=>{
    const rules = check(scheme,profile,schemeDate);
    return {scheme,index,rules,pass:rules.every(r=>r.passes)};
  });
  page=0; search=''; view='yes';
  show('results');
}
function renderResults() {
  const count = matches.filter(m=>m.pass).length;
  $('#content').innerHTML = `
    <div class="row heading"><div><h2>${count} ${t('possible matches','संभावित योजनाएँ','possible matches')}</h2>
    <p>${profile.occupation} · ${profile.state} · Age ${profile.age} · ${money(profile.income)}/year</p></div>
    <button class="outline" data-action="edit">Edit profile</button></div>
    <p class="note">Sample rules from the project dataset. These results do not establish eligibility. Verify current terms with the relevant department.</p>
    <div class="tools"><button data-tab="yes">Matches (${count})</button><button data-tab="no">Other schemes (${schemes.length-count})</button><input id="query" type="search" placeholder="Search by name or benefit" aria-label="Search schemes"></div>
    <section class="results" aria-live="polite"></section><div class="page"></div>`;
  $('#query').value=search;
  $('#query').oninput=e=>{search=e.target.value;page=0;list();};
  list();
}
function list() {
  document.querySelectorAll('[data-tab]').forEach(b=>{
    b.classList.toggle('active',b.dataset.tab===view);
    b.setAttribute('aria-pressed',String(b.dataset.tab===view));
  });
  const rows=matches.filter(m=>m.pass===(view==='yes') && [m.scheme.name,m.scheme.code,m.scheme.summary,m.scheme.benefit].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const size=6;
  $('.results').innerHTML = rows.slice(page*size,(page+1)*size).map(({scheme:s,index,pass,rules})=>`
    <button class="result" data-detail="${index}">
      <span class="badge ${pass?'':'bad'}">${pass?'Sample match':'Check · '+rules.find(r=>!r.passes).label}</span>
      <strong>${esc(s.name)}</strong><span class="muted">${esc(s.summary)}</span>
      <span class="row">${pass?'Why it matches & documents':'See unmet rules'}<span class="arrow">→</span></span>
    </button>`).join('') || '<div class="panel">No results here. Try editing the profile, switching tabs or clearing search.</div>';
  $('.page').innerHTML = rows.length>size?`<button data-action="prev" ${page?'':'disabled'}>← Previous</button> ${page+1} / ${Math.ceil(rows.length/size)} <button data-action="next" ${(page+1)*size>=rows.length?'disabled':''}>Next →</button>`:'';
}
function modal(html) {
  $('#body').innerHTML=html;
  $('#modal').showModal();
  $('#modal').scrollTop=0;
}
function detail(index) {
  const {scheme:s,pass,rules} = matches[index];
  modal(`<div class="kicker">Sample record · ${esc(s.code)}</div><h2 id="title">${esc(s.name)}</h2>
    <p class="muted">${esc(s.ministry)}</p>
    <p class="note">Illustrative data only. Confirm current rules and required documents with the department before applying.</p>
    <h3>Benefit in the sample</h3><p>${esc(s.benefit)}</p>
    <h3>${pass?'Why it matches':'Why it didn’t match'}</h3>
    <ul class="checks">${rules.map(r=>`<li class="${r.passes?'':'bad'}"><span>${r.passes?'✓':'×'} ${r.label}</span><span>${esc(r.expected)}</span></li>`).join('')}</ul>
    <h3>Sample document checklist</h3><ul>${s.docs.map(doc=>'<li>'+esc(doc)+'</li>').join('')||'<li>None listed</li>'}</ul>
    <a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">Verify separately on myScheme ↗</a>`);
}
main.onclick=e=>{
  const b=e.target.closest('button');
  if (!b || b.disabled) return;
  const {action,profile:sample,detail:id,tab}=b.dataset;
  if (sample!==undefined) {
    profile={...profiles[sample],community:'Unspecified',disabled:false};
    step=0;
    show('review');
  } else if (id!==undefined) detail(Number(id));
  else if (tab) {view=tab;page=0;list();}
  else if (action==='ask') {step=0;show('ask');}
  else if (action==='edit') show('review');
  else if (action==='back' && step>0) {step--;show('ask');}
  else if (action==='next'||action==='prev') {page+=action==='next'?1:-1;list();$('.tools').scrollIntoView();}
  else if (action==='reset'||action==='back') reset();
};
$('#home').onclick=e=>{e.preventDefault();reset();};
$('#about').onclick=()=>modal(`<h2 id="title">How the demo works</h2>
  <h3>1 · Build a fictional profile</h3><p>Choose an example or answer guided questions. The language picker changes the assistant prompts. Scheme records are in English.</p>
  <h3>2 · Compare the rules</h3><p>The browser compares each profile against 82 sample records from the repository. Each card shows the individual checks. Try increasing a farmer’s income and comparing the two tabs.</p>
  <h3>3 · Inspect the difference</h3><p>Open a result to see its rules and document list. Missing optional details cannot satisfy restricted rules.</p>
  <p class="note">This offline simulation uses JavaScript. The Java backend, database, Groq and WhatsApp are not connected. Reset or refresh to discard the profile.</p>
  <a href="https://github.com/shivam-shukla888/Yojna-Setu" target="_blank" rel="noopener noreferrer">View source code ↗</a>`);
language.onchange=()=>{
  if (stage==='review'||stage==='ask') {
    const values = [...new FormData($('#profile'))];
    form();
    for(const [key,value] of values) $('#profile').elements[key].value=value;
  } else show(stage);
};
reset();
