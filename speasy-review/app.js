'use strict';
const $ = s => document.querySelector(s);
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const iconPaths = {
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  saved:'M5 12l4 4 10-10 M20 12a8.5 8.5 0 1 1-6-8',
  right:'M5 12h14m-6-6 6 6-6 6', back:'M19 12H5m6-6-6 6 6 6',
  arrow:'M6 18 18 6M6 6h12v12', next:'m9 6 6 6-6 6',
  report:'M5 3h10l4 4v14H5zM9 16h6m-6-4h6M14 3v5h5',
  git:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 12h6m8 0h6',
  chart:'M3 4v16h18M7 14l4-5 4 3 5-7', code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  check:'M4 12l5 5L20 6', checks:'M9 5h11M9 12h11M9 19h11M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  zoom:'M4 10V4h6M14 4h6v6M4 14v6h6m4 0h6v-6',
  x:'M6 6l12 12M18 6 6 18', copy:'M9 9h11v12H9zM5 15H3V3h11v2',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.3',
  menu:'M3 6h18M3 12h18M3 18h18'
};
const ic = (name, size=16) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[name]}"/></svg>`;
const external = (url, title) => `<a class="out" rel="noopener noreferrer" target="_blank" href="${url}">${esc(title)} ${ic('arrow',13)}</a>`;
const buttons = {approve:'Approve', changes:'Request changes', defer:'Defer'};
const labels = {approve:'Approved', changes:'Changes requested', defer:'Deferred','':'Pending'};
const tabs = {evidence:['chart','Evidence'],diff:['code','Code diff'],checks:['checks','Test results'],draft:['report','PR draft']};
const version = 'speasy-review:v1:' + order.map(k=>EVIDENCE.patches[k].sha.slice(0,10)).join('-');
const blank = () => Object.fromEntries(order.map(k=>[k,{ticks:items[k].checks.map(()=>false),notes:'',decision:''}]));
let state=blank(), canSave=true, current='', tab='', timer;
function valid(s){
  return s && order.every(k=>{
    const t=s[k];
    return t && Array.isArray(t.ticks) && t.ticks.length===items[k].checks.length &&
      t.ticks.every(b=>typeof b==='boolean') && typeof t.notes==='string' && t.notes.length<=10000 &&
      Object.hasOwn(labels,t.decision) && typeof t.decision==='string' &&
      (t.decision!=='approve'||t.ticks.every(Boolean));
  });
}
try {
  const old=JSON.parse(localStorage.getItem(version));
  if(valid(old))state=old;
} catch {canSave=false;}
function save(){
  try {localStorage.setItem(version,JSON.stringify(state)); canSave=true;} catch {canSave=false;}
  $('#storage').innerHTML=canSave ? ic('saved')+' Saved locally' : ic('info')+' Session only · Export to save';
}
function notify(txt){
  $('#toast').textContent=txt; $('#toast').hidden=false;
  clearTimeout(timer); timer=setTimeout(()=>$('#toast').hidden=true,3200);
}
const done = keys => keys.filter(k=>state[k].decision).length;
const count = k => state[k].ticks.filter(Boolean).length;
const num = k => primary.includes(k) ? '0'+(primary.indexOf(k)+1) : '#'+k;
const route = (k, view='evidence') => '#'+k+(view==='evidence'?'':'/'+view);
function navRow(k){
  const d=state[k].decision;
  return `<a href="${route(k)}" class="queue-row" ${k===current?'aria-current="page"':''}>
    <span class="num">${num(k)}</span>${esc(items[k].short)}
    <span class="mark ${d||(count(k)?'part':'')}" aria-label="${labels[d]}" title="${labels[d]}">${d==='approve'?ic('check',13):d==='changes'?'!':d==='defer'?'–':''}</span></a>`;
}
function queue(){
  const open = earlier.includes(current)||$('#prior')?.open;
  $('#queue').innerHTML=`<div class="queue-title"><h2>Review queue</h2><button data-action="help" aria-label="How to review" title="How to review">${ic('info',18)}</button></div>
    <div class="progress-label">${done(primary)} of 3 decisions</div>
    <progress max="3" value="${done(primary)}" aria-label="Scientific decisions"></progress>
    <div class="group">Scientific fixes</div>${primary.map(navRow).join('')}
    <details id="prior" ${open?'open':''}><summary>${ic('next',14)} Earlier patches <span>${done(earlier)}/5</span></summary>${earlier.map(navRow).join('')}</details>
    <div class="links">
      <a href="#reports" ${current==='reports'?'aria-current="page"':''}>${ic('report',17)} All test reports</a>
      <a href="assets/evidence.zip" download>${ic('download',17)} Evidence ZIP</a>
      <button data-action="help">${ic('info',17)} Review guide</button>
    </div>
    <div class="source">Base revision<br>${external(base+'/tree/'+revision,'SciQLop/speasy')} <code>a11f083</code></div>
    <div class="compact">
      <label>${ic('menu',19)}<select aria-label="Choose a patch" id="jump">
        ${order.map(k=>`<option value="${k}" ${current===k?'selected':''}>${num(k)} · ${esc(items[k].short)} ${state[k].decision?'· '+labels[state[k].decision]:''}</option>`).join('')}
        <option value="reports" ${current==='reports'?'selected':''}>All test reports</option>
      </select></label>
      <button data-action="help" aria-label="How to review">${ic('info',18)}</button>
      <button data-action="review" class="jump-review">Your review ${ic('next',14)}</button>
    </div>`;
  $('#jump').onchange=e=>location.hash=e.target.value;
}
function manual(){
  const k=current, p=items[k], t=state[k], complete=t.ticks.every(Boolean);
  const next=order[order.indexOf(k)+1];
  $('#review').innerHTML=`<section class="panel manual">
    <div class="row"><h2>Your review</h2><span class="score">${count(k)} / ${p.checks.length} checked</span></div>
    <progress value="${count(k)}" max="${p.checks.length}" aria-label="Manual checks"></progress>
    <div class="checklist">${p.checks.map(([name,desc,link],i)=>`
      <div class="check"><input id="tick${i}" type="checkbox" data-tick="${i}" ${t.ticks[i]?'checked':''}>
        <label for="tick${i}"><strong>${esc(name)}</strong>${esc(desc)}</label>
        <a href="${route(k,link)}" data-see="${link}" title="Open ${tabs[link][1]}" aria-label="${esc(name)} · Open ${tabs[link][1]}">${ic('arrow',15)}</a>
      </div>`).join('')}</div>
    <label for="notes" class="label">Review notes <small>Optional</small></label>
    <textarea id="notes" maxlength="10000" placeholder="Questions, risks or requested changes…" rows="3"></textarea>
    <label for="decision" class="label">Decision</label>
    <div class="decision"><select id="decision" aria-describedby="guidance" class="${t.decision}">
      <option value="">Choose a decision</option>
      ${Object.entries(buttons).map(([d,l])=>`<option value="${d}" ${d==='approve'&&!complete?'disabled':''} ${t.decision===d?'selected':''}>${l}</option>`).join('')}
    </select></div>
    <p id="guidance">${!complete?'Check every item to enable approval.':'You can revise your decision at any time.'}</p>
    ${k==='interpolation'||!next?`<button data-action="export" class="primary">Review summary ${ic('right')}</button>`:`<a class="primary" href="${route(next)}">Next patch ${ic('right')}</a>`}
  </section>
  <div class="privacy">${ic('lock',15)}<span>${canSave?'Saved in this browser only.':'Storage unavailable. Export to save.'} Nothing is submitted to GitHub.</span></div>`;
  $('#notes').value=t.notes;
  $('#notes').oninput=e=>{t.notes=e.target.value;save();};
  $('#decision').onchange=e=>{t.decision=e.target.value; e.target.className=t.decision; save();queue();notify(labels[t.decision]+' · '+p.short);};
  document.querySelectorAll('[data-tick]').forEach(el=>el.onchange=()=>{
    t.ticks[+el.dataset.tick]=el.checked;
    if(!el.checked && t.decision==='approve'){t.decision='';notify('Approval cleared. Review the unchecked item.');}
    save();queue();manual();$('#'+el.id).focus({preventScroll:true});
  });
}

const table = rows => '<div class="scroll"><table>'+rows.map((row,n)=>'<tr>'+row.map(value=>n?'<td>'+esc(value)+'</td>':'<th>'+esc(value)+'</th>').join('')+'</tr>').join('')+'</table></div>';
const windTimes=EVIDENCE.wind.map(([t])=>{const [h,m,s]=t.split(':').map(Number);return (h*3600+m*60+s)/86400;});
function windPlot(){
  const x=i=>42+windTimes[i]*538, y=v=>12+(6-v)*12;
  const ticks=[6,3,0,-3,-6].map(v=>`<text x="32" y="${y(v)+4}" text-anchor="end">${v}%</text><path d="M42 ${y(v)}H580"/>`).join('');
  const times=[0,4,8,12,16,20,24].map(h=>`<text x="${42+h*538/24}" y="203" text-anchor="middle">${String(h).padStart(2,'0')}:00</text>`).join('');
  const path=EVIDENCE.wind.map((row,i)=>`M${x(i).toFixed(2)} ${y(row[1]).toFixed(2)}h.01`).join('');
  return `<div class="legend"><span class="dot"></span>Before<span class="line"></span>After<span class="space"></span>16 Oct 2015 · UTC</div>
    <div class="plot"><svg viewBox="0 0 600 216" role="img" aria-label="Daily relative to hourly integrated flux. Before ranges from minus 6.84 to plus 4.54 percent. After stays at zero.">
      <g class="axis">${ticks}${times}</g>
      <path stroke="#dc652b" opacity=".78" stroke-width="3.4" stroke-linecap="round" d="${path}"/>
      <path stroke="var(--teal)" stroke-width="2.7" d="M42 ${y(0)}H580"/>
      <g id="cursor" visibility="hidden"><path d="M0 10V184" stroke="#243c56" stroke-dasharray="3 3"/><circle r="4" fill="#ca5216" stroke="white"/></g>
    </svg><input id="point" type="range" min="0" max="3420" value="0" aria-label="Inspect Wind record"></div>
    <div id="reading">Move across the chart to inspect a record.</div>
    <p class="detail">Difference = 100 × (daily / hourly − 1). The median absolute difference fell from 3.32% to 0%. Each dot represents one spectrum.</p>`;
}
function bindPlot(){
  const slider=$('#point');
  if(!slider)return;
  function show(){
    const [time,v,end]=EVIDENCE.wind[+slider.value];
    $('#cursor').setAttribute('visibility','visible');
    $('#cursor').setAttribute('transform','translate('+(42+538*windTimes[slider.value])+' 0)');
    $('#cursor circle').setAttribute('cy',12+(6-v)*12);
    $('#reading').textContent=time+' UTC   ·   Before '+v.toFixed(3)+'%   ·   After '+end+'%';
    slider.setAttribute('aria-valuetext',$('#reading').textContent);
  }
  slider.onpointermove=e=>{
    const box=slider.getBoundingClientRect();
    const f=(e.clientX-box.left)/box.width;
    let lo=0,hi=3420;
    while(lo<hi){const mid=(lo+hi)>>1; if(windTimes[mid]<f)lo=mid+1;else hi=mid;}
    slider.value=lo&&f-windTimes[lo-1]<windTimes[lo]-f?lo-1:lo;
    show();
  };
  slider.oninput=slider.onfocus=show;
}
function pspPlot(k){
  const before=JSON.parse(EVIDENCE.logs['psp-before.json']).days;
  const after=JSON.parse(EVIDENCE.logs['psp-after.json']).days;
  const byDay = Object.keys(before).map((d,i)=>{
    const a=before[d], b=after[d];
    return k==='export'?[1+i+' Jan',a.formats.cdf.positive.toLocaleString('en-US'),a.formats.cdf.above_10pct,b.formats.cdf.above_10pct]:
      [1+i+' Jan',a.identity.energy_cells.toLocaleString('en-US'),a.identity.mismatches.length?'Mismatch':'Match',b.identity.mismatches.length?'Mismatch':'Match'];
  });
  return `<div class="psp">${table([['2022',k==='export'?'Positive integrals':'Cells tested','Before','After'],...byDay])}</div>
    <p class="detail">${k==='export'?'CDF and NetCDF yielded the same counts. Each positive integral enters the denominator once.':'Each day includes all recorded timestamps for one wedge. A single mismatched field fails that day.'}</p>`;
}

const plots = {
  integrals:['figures/wind-integrals','Daily vs. hourly integrals','Daily and hourly results differed for 3,215 Wind spectra before the fix. All 3,421 now agree.'],
  export:['figures/psp-export','Widths after export','The estimated width of channel 32 was 21.95% too high in the first record. The fix preserves the original widths for all 32 channels.'],
  interpolation:['figures/psp-interpolation','Coordinates after interpolation','Two of seven fields matched each day before the patch. All seven matched on each of three days after the patch.'],
  '409':['mms-gap','MMS time series gaps','The same 9,087 MMS records with and without breaks at two gaps.'],
  results:['results','All three comparisons','Overview of the Wind and Parker Solar Probe tests before and after the three fixes.']
};
const plotPath = k => 'assets/'+plots[k][0]+'.png';
const plotBundle = '<a class="btn" href="assets/figures/speasy-figures.zip" download>'+ic('download')+' All 3 PNGs</a>';
const figure = k => `<button class="textbtn" data-action="figure" data-name="${k}">${ic('zoom',15)} ${k==='409'?'Enlarge plot':'View figure'}</button>`;
function gallery(){
  return `<div class="row"><h2>Scientific figures</h2>${plotBundle}</div>
  <div class="gallery">${primary.map(k=>`<button data-action="figure" data-name="${k}">
    <img class="full" width="2520" height="1680" src="${plotPath(k)}" alt="">
    <span>${num(k)} · ${items[k].short} ${ic('zoom',14)}</span></button>`).join('')}</div>
    <button class="textbtn" data-action="figure" data-name="results">${ic('chart')} View combined comparison</button>`;
}
function evidence(k){
  const p=items[k];
  const science=primary.includes(k);
  const lead = science ? `<section class="panel result">
      <div class="row"><h2>${p.heading}</h2>${figure(k)}</div>
      <div class="dataset">${p.source}</div>
      <div class="metric"><div class="figures"><b>${p.stat}</b>${ic('right',26)}<b>${p.after}</b></div><span>${p.metric}</span></div>
      ${k==='integrals'?windPlot():pspPlot(k)}</section>`:
    k==='409'?`<section class="panel result"><div class="row"><h2>MMS 1 · 18 Nov 2015</h2>${figure(k)}</div><img src="assets/mms-gap.png" class="full" alt="Same measurements before and after breaking lines at two gaps"></section>`:'';
  return lead+`<section class="story">${p.story.map(([title,desc],n)=>`<h2>${esc(title)}</h2><p>${esc(desc)}</p>${!n&&p.table?table(p.table):''}`).join('')}
    ${science?`<p class="note">${k==='integrals'?'Wind 3DP · WI_PLSP_3DP / FLUX_STACKED. '+external('https://doi.org/10.48322/c4mf-9n52','Dataset'):
      'EPI-Lo Channel E can contain ions. These tests measure software reproducibility. They cannot establish a calibration error or a change to published science. '+external('https://spp-isois.sr.unh.edu/data_public/ISOIS_Data_Glossary.pdf','Instrument guide')}</p>`:
      external(base+'/issues/'+k,'Issue #'+k)+(k==='376'?' &nbsp; '+external(base+'/pull/453','PR #453'):'')}
    </section><div class="row foot"><a href="${route(k,'checks')}">See test results</a><a class="btn" href="${route(k,'diff')}">Inspect diff ${ic('right')}</a></div>`;
}
function splitDiff(k){
  return EVIDENCE.patches[k].diff.trimEnd().split(/^diff --git /m).filter(Boolean).map(block=>{
    const lines=('diff --git '+block.trimEnd()).split('\n');
    const name=lines[0].split(' b/').pop();
    const plus=lines.filter(s=>s.startsWith('+')&&!s.startsWith('+++ ')).length;
    const minus=lines.filter(s=>s.startsWith('-')&&!s.startsWith('--- ')).length;
    return {lines,name,plus,minus};
  });
}
const stats = (a,b)=>`<span class="stats"><b>+${a}</b> <b>−${b}</b></span>`;
function diffView(k,files){
  const p=EVIDENCE.patches[k];
  return `<div class="row toolbar"><strong>${files.length} files changed</strong><button class="btn" data-action="patch">${ic('download')} Download patch</button></div>
    ${files.map(({lines,name,plus,minus},i)=>{
      let old=0,now=0;
      const listing=lines.slice(1).map(line=>{
        const h=line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)/);
        if(h){old=Number(h[1]);now=Number(h[2]);}
        const kind=h||line.startsWith('+++ ')||line.startsWith('--- ')||![' ','+','-'].includes(line[0])?'meta':line[0]==='+'?'add':line[0]==='-'?'del':'ctx';
        const a=kind==='del'||kind==='ctx'?old++:'';
        const b=kind==='add'||kind==='ctx'?now++:'';
        return `<span class="${kind}"><i>${a}</i><i>${b}</i>${esc(line)}</span>`;
      }).join('');
      return `<details ${!i?'open':''} class="panel file"><summary>${ic('next',14)}<code>${esc(name)}</code>${stats(plus,minus)}</summary><pre tabindex="0" class="diff"><code>${listing}</code></pre></details>`;
    }).join('')}
    <p class="note">Independent branch <code>fix/${items[k].branch}</code> · ${items[k].commit}<br>SHA-256 <code>${p.sha}</code></p>`;
}

function logFile(filename,text){
  return `<details class="panel log"><summary>${ic('next',14)}<code>${esc(filename)}</code></summary><pre tabindex="0">${esc(text)}</pre></details>`;
}
const logs = names=>names.map(n=>logFile(n,EVIDENCE.logs[n])).join('');
const scripts = names=>names.map(n=>logFile(n,EVIDENCE.checks[n])).join('');
const zip = `<a href="assets/evidence.zip" download class="btn">${ic('download')} Evidence ZIP</a>`;
const scope = `<p class="note">These are recorded, targeted Linux runs. Suites overlap. The full project suite, documentation build and other platforms remain untested. The results do not imply maintainer approval.</p>`;
const runs = [
  ['Science only · bfdbb80','311 passed','59 subtests · 69 warnings'],
  ['Combined · 0ec99d4','683 passed','139 subtests · 82 warnings'],
  ['Offline · Python 3.10–3.14','304 passed each','2 skipped · 2 deselected each']
];
function tests(k){
  const p=items[k], science=primary.includes(k);
  const focus={
    integrals:'All 3,421 Wind spectra now match an independent calculation. The targeted integral suite passed 75 tests and 44 subtests with 3 deselected.',
    export:'Both writers passed 126 shape cases each. Independent readers found no remaining on-disk width errors for the three PSP days.',
    interpolation:'The pipeline preserved all 3,421 Wind records and a reversed subset of 489 in both formats. The repeated PSP grid retained both widths across 265 output records.'
  };
  return `<section class="story tests"><div class="row"><h2>Recorded test results</h2><a href="#reports">All reports ${ic('right',14)}</a></div>
    <p>${science?focus[k]:'The earlier targeted run passed 578 tests and 105 subtests with 50 warnings. This count covers all five earlier patches. Check the limitations separately.'}</p>
    ${science?table([['Regression checks','Passed','Failed'],['Before · 37d7044','1','4'],['Science only · bfdbb80','5','0'],['Combined · 0ec99d4','5','0']]):''}
    <h3>Evidence files</h3>${logs(p.logs)}
    ${science?`<h3>Regression logs</h3>${logs(['baseline.log','standalone/invariants.log','invariants-after.log','standalone/network.log'])}
    <h3>Verification code</h3>${scripts(['test_invariants.py',...p.scripts])}`:''}
    ${scope}<div class="row foot">${zip}<a href="${route(k,'draft')}">Read PR draft ${ic('right')}</a></div></section>`;
}
function reports(){
  const names=Object.keys(EVIDENCE.logs);
  const groups=[
    ['Regression checks',names.filter(n=>/baseline|invariants/.test(n))],
    ['Integration and compatibility',names.filter(n=>/network|combined|python-|^lint|^patches/.test(n))],
    ['Scientific data checks',names.filter(n=>/wind|psp|^shapes|^pipeline|^integrals/.test(n))],
    ['Earlier patches', names.filter(n=>n.startsWith('earlier/'))]
  ];
  return `<div class="over">Speasy / Verification</div><div class="row"><h1>All test reports</h1>${zip}</div>
    <p class="intro">Four of five regression checks failed on the earlier build. All five passed with the three scientific fixes applied.</p>
    <section class="story">${table([['Targeted suite','Tests','Details'],...runs])}${scope}
    ${gallery()}
    <h2>Reproduce the checks</h2><p>Start from ${external(base+'/tree/'+revision,'a11f083')}. The ZIP includes the patches, input hashes, scripts, logs, derived Wind data and figures. Original mission files are retrieved separately from NASA.</p>
    ${logFile('REPRODUCE.md',EVIDENCE.reproduce)}
    ${groups.map(([title,n])=>`<h2>${title} <small>${n.length}</small></h2>${logs(n)}`).join('')}
    <h2>Scripts and input hashes</h2>${scripts(Object.keys(EVIDENCE.checks))}
    <h2>Data and credits</h2>
    <p>NASA CDAWeb and the ${external('https://doi.org/10.48322/c4mf-9n52','Wind 3DP team')}. Thanks to the Integrated Science Investigation of the Sun (IS☉IS) Science Team (PI David McComas, Princeton University). ${external('https://doi.org/10.1007/s11214-014-0059-1','McComas et al. (2016)')} · ${external('https://spp-isois.sr.unh.edu/ISOIS_Terms_of_Use.html','Mission terms')}</p>
    <p>Channel E is susceptible to ion contamination. Comparisons test software reproducibility only.</p>
    <p><a href="assets/speasy-license.txt">Speasy MIT license</a> · <a href="assets/inter-license.txt">Inter font license</a></p>
    </section>`;
}
function draft(k){
  const [title,...body]=EVIDENCE.patches[k].draft.split('\n');
  return `<div class="row toolbar"><strong>Unsubmitted draft</strong><button class="btn" data-action="copy">${ic('copy')} Copy draft</button></div>
  <section class="panel draft"><h2>${esc(title)}</h2><pre>${esc(body.join('\n').trim())}</pre></section>
  <p class="note">Check the claims and add any remaining limitations before sharing. Copying a draft does not create a pull request.</p>`;
}
function render(){
  let [k,view]=location.hash.slice(1).split('/');
  current=order.includes(k)||k==='reports'?k:'integrals';
  tab=Object.hasOwn(tabs,view)?view:'evidence';
  k=current;
  const all=k==='reports', p=items[k];
  document.title=(all?'Test reports':p.title)+' · Speasy review';
  $('#layout').classList.toggle('reports',all);
  queue();
  if(all){$('#review').innerHTML=''; $('#main').innerHTML=reports();}
  else {
    const files=splitDiff(k);
    const content={evidence, diff:diffView,checks:tests, draft}[tab](k,files);
    $('#main').innerHTML=`<div class="over">${primary.includes(k)?'Scientific fix &nbsp; / &nbsp; '+num(k)+' of 03':'Earlier patch &nbsp; / &nbsp; '+num(k)}</div>
      <h1>${esc(p.title)}</h1><p class="intro">${esc(p.intro)}</p>
      <div class="meta">${ic('git')}<code title="Local branch fix/${p.branch}">${p.commit}</code><em></em>${files.length} files
      ${stats(files.reduce((s,f)=>s+f.plus,0),files.reduce((s,f)=>s+f.minus,0))}${!primary.includes(k)?'<em></em>'+external(base+'/issues/'+k,num(k)):''}</div>
      ${p.warning?`<div class="warn">${ic('info',18)}<span>${esc(p.warning)}</span></div>`:''}
      <div class="tabs">${Object.entries(tabs).map(([v,[icon,label]])=>`<a href="${route(k,v)}" ${tab===v?'aria-current="page"':''}>${ic(icon,17)}${label}</a>`).join('')}</div>${content}`;
    manual();bindPlot();
  }
  scrollTo(0,0);
}

function download(name,content,type='text/plain'){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function dialog(title,content,wide=false){
  $('#modal').classList.toggle('wide',wide);
  $('#modal-content').innerHTML=`<div class="row"><h2 id="modal-title">${esc(title)}</h2><button data-action="close" aria-label="Close">${ic('x',22)}</button></div>${content}`;
  if(!$('#modal').open)$('#modal').showModal();
  $('#modal').scrollTop=0;
}
function summary(){
  const section=(title,group)=>`<h3>${title} · ${done(group)}/${group.length} decisions</h3>${group.map(k=>`<a href="${route(k)}" data-action="close" class="summary-row"><span>${num(k)} · ${esc(items[k].short)}</span><span>${count(k)}/${items[k].checks.length}</span><b class="${state[k].decision}">${labels[state[k].decision]}</b></a>`).join('')}`;
  dialog('Review summary',section('Scientific fixes',primary)+section('Earlier patches',earlier)+`
    <p>Both files include your notes and decisions. Download a readable report or use a JSON backup to continue in another browser. No review is posted to GitHub.</p>
    <div class="actions"><button class="primary" data-action="md">${ic('download')} Markdown report</button>
    <button class="btn" data-action="json">${ic('download')} JSON backup</button>
    <button class="textbtn" data-action="restore">Restore backup</button></div>`);
}
function markdown(){
  let out='# Speasy patch review\n\nBase '+base+'/tree/'+revision+'\n\nExported '+new Date().toISOString()+'\n\n';
  for(const group of [primary,earlier]){
    out+='## '+(group===primary?'Scientific fixes':'Earlier patches')+' ('+done(group)+'/'+group.length+' decisions)\n\n';
    for(const k of group){
      const p=items[k],t=state[k];
      out+='### '+num(k)+' · '+p.title+' · '+p.commit+'\n\n**'+labels[t.decision]+'**\n\n'+p.intro+'\n\n';
      if(p.warning)out+='> '+p.warning+'\n\n';
      p.checks.forEach(([name,help],i)=>out+='- ['+(t.ticks[i]?'x':' ')+'] **'+name+'** — '+help+'\n');
      out+='\nReviewer notes\n\n'+(t.notes?t.notes.split('\n').map(x=>'    '+x).join('\n'):'(None)')+'\n\n';
      out+='[Evidence](https://savannahy.github.io/speasy-review/'+route(k)+') · [Diff](https://savannahy.github.io/speasy-review/'+route(k,'diff')+') · [Checks](https://savannahy.github.io/speasy-review/'+route(k,'checks')+')\n\n';
    }
  }
  return out+'This file records local review choices. No GitHub submission was made.\n';
}
function help(){
  dialog('How to review',`<ol>
    <li><strong>Start with the three scientific fixes.</strong> Read the evidence and compare the original and patched behavior. The five earlier issues are tracked separately.</li>
    <li><strong>Inspect the implementation.</strong> Expand files in Code diff, compare the recorded Test results and read the proposed PR draft. The links beside each checkbox open the relevant material.</li>
    <li><strong>Record your judgment.</strong> Only check a box after verifying it. Approval requires every check. You can request changes or defer at any time. A decision counts toward progress even if you defer.</li>
    <li><strong>Keep your work.</strong> Export a Markdown report or save a JSON backup. This page is public. It stores decisions and notes in this browser on this site only. Clearing site data erases them. Avoid sensitive information.</li>
    </ol><p>Codex agents prepared and cross-checked the patches. Human review is still yours. No upstream PR is created here.</p>
    <div class="actions">${zip}<a href="#reports" class="btn" data-action="close">All test reports</a><button data-action="export" class="textbtn">Review summary</button></div>`);
}
let pending;
$('#restore').onchange=async e=>{
  const file=e.target.files[0]; e.target.value='';
  if(!file)return;
  try{
    if(file.size>1500000)throw Error();
    const data=JSON.parse(await file.text());
    if(data.version!==version||!valid(data.state))throw Error();
    pending=data.state;
    dialog('Replace this review?',`<p>The backup contains ${doneBackup(pending)} decisions across eight patches. Restoring it replaces your current checks, notes and decisions in this browser.</p><div class="actions"><button class="btn" data-action="export">Cancel</button><button class="primary" data-action="apply">Restore backup</button></div>`);
  }catch{dialog('Backup could not be loaded','<p>Choose a JSON backup exported by this version of the review. Your current progress is unchanged.</p><button class="btn" data-action="export">Back to summary</button>');}
};
const doneBackup=s=>order.filter(k=>s[k].decision).length;
const actions={
  help, export:summary, close:()=>$('#modal').close(),
  figure:el=>{
    const key=el.dataset.name;
    const src=plotPath(key);
    const [,title,description]=plots[key];
    const more=primary.includes(key)?`${plotBundle}<button class="textbtn" data-action="figure" data-name="results">Full comparison</button>`:'';
    dialog(title,`<div class="actions plot-actions">
      <a class="btn" download href="${src}">${ic('download')} Download PNG</a>
      <a class="btn" href="${src}" target="_blank" rel="noopener">${ic('zoom')} Full size</a>${more}
      </div><img class="full detail-figure" src="${src}" alt="${esc(description)}">`,true);
  },
  review:()=>$('#review').scrollIntoView(),
  patch:()=>download(EVIDENCE.patches[current].filename,EVIDENCE.patches[current].diff),
  copy:async()=>{
    try{await navigator.clipboard.writeText(EVIDENCE.patches[current].draft);notify('Draft copied');}
    catch{window.getSelection().selectAllChildren($('.draft'));notify('Draft selected. Use your copy shortcut.');}
  },
  md:()=>download('speasy-review.md',markdown(),'text/markdown'),
  json:()=>download('speasy-review.json',JSON.stringify({version,state},null,2),'application/json'),
  restore:()=>$('#restore').click(),
  apply:()=>{if(valid(pending)){state=pending;pending=null;save();render();$('#modal').close();notify('Review restored');}}
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  if(el)actions[el.dataset.action](el);
  const link=e.target.closest('[data-see]');
  if(link&&link.dataset.see===tab){$('.tabs').scrollIntoView();$('#main').focus({preventScroll:true});}
});
$('#export').innerHTML=ic('download',17)+' Export review';
$('#export').onclick=summary;
$('#modal').onclick=e=>{if(e.target===$('#modal'))$('#modal').close();};
window.addEventListener('hashchange',render);
window.addEventListener('storage',e=>{
  if(e.key!==version||!e.newValue)return;
  const next=JSON.parse(e.newValue);
  if(valid(next)){state=next;queue();if(current!=='reports')manual();}
});
save();render();
