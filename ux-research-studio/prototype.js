(() => {
  const root = document.getElementById('studio-prototype');
  if (!root) return;

  // Screen images can be added here after capture. Keep alt text and hotspot
  // positions alongside each image. The HTML recreation remains the fallback.
  const captures = {};
  const steps = ['dashboard', 'overview', 'analysis', 'findings', 'reports', 'preview'];
  const labels = {
    dashboard: 'Dashboard', overview: 'Project Overview', analysis: 'Analysis',
    findings: 'Findings', reports: 'Reports', preview: 'PDF Preview', new: 'New Project',
  };
  const button = (name, to, kind = '') => '<button class="uxp-btn '+kind+'" type="button" data-to="'+to+'">'+name+'</button>';
  const note = (label, value) => '<div class="uxp-tile"><span>'+label+'</span><strong>'+value+'</strong></div>';
  const screens = {
    dashboard: () => '<span class="uxp-kicker">Your research</span><h3>Dashboard</h3><p>Pick up a study or start a new one.</p><div class="uxp-panel uxp-active"><span class="uxp-kicker">Continue your study</span><h4>Hotel Booking</h4><p>How travellers decide which stay to book.</p><div class="uxp-actions">'+button('Continue','overview')+button('New Project','new','subtle')+'</div></div>',
    new: () => '<span class="uxp-kicker">Projects</span><h3>Create Research Project</h3><p>This is a preview of the setup screen. The walkthrough uses an existing demo study.</p><div class="uxp-panel"><span class="uxp-kicker">Project name</span><div class="uxp-input">e.g. Hotel Booking</div><div class="uxp-actions">'+button('Open the demo study','overview')+'</div></div>',
    overview: () => '<span class="uxp-kicker">Projects / Hotel Booking</span><h3>Project Overview</h3><p>See what’s collected, what needs review and what’s linked to findings.</p><div class="uxp-tiles">'+note('Collect','Sources')+note('Review','Analysis')+note('Connect','Findings')+'</div><div class="uxp-panel uxp-active"><span class="uxp-kicker">Example recording</span><h4>Booking interview</h4><p>Transcript available for review.</p>'+button('Open analysis','analysis')+'</div>',
    analysis: () => '<span class="uxp-kicker">Hotel Booking / Analysis</span><h3>Review the transcript</h3><p>Check the wording and speaker labels against the recording.</p><div class="uxp-panel"><span class="uxp-kicker">Fictional excerpt · Participant 01</span><blockquote>“I wanted to know if I could cancel before I paid.”</blockquote><span class="uxp-tag">Cancellation clarity</span></div><div class="uxp-panel uxp-active"><span class="uxp-kicker">Apple Intelligence · On-device</span><h4>Organise evidence for review</h4><p>Review how the excerpt was classified, then follow it to a finding.</p>'+button('Open Findings','findings')+'</div>',
    findings: () => '<span class="uxp-kicker">Hotel Booking / Findings</span><h3>Trace a finding to its source</h3><p>Check the evidence before carrying a finding into a report.</p><div class="uxp-panel"><span class="uxp-kicker">Sample finding</span><h4>Show cancellation terms before payment</h4><p>Source &amp; details: Booking interview · example transcript</p>'+button('View linked transcript','analysis','subtle')+'</div><div class="uxp-actions">'+button('Open Reports','reports')+'</div>',
    reports: () => '<span class="uxp-kicker">Hotel Booking / Reports</span><h3>Generate your research documents</h3><p>Decide what to include and preview it before sharing.</p><div class="uxp-panel uxp-active"><h4>Output Settings</h4><div class="uxp-tiles">'+note('Report type','Research Summary')+note('Participant labels','Anonymised')+'</div><div class="uxp-actions">'+button('Generate &amp; Preview','preview')+'</div></div>',
    preview: () => '<span class="uxp-kicker">Hotel Booking / Reports</span><h3>PDF preview</h3><p>In the Mac app, this is where you review the report before downloading it.</p><div class="uxp-panel uxp-paper"><span class="uxp-kicker">Fictional report preview</span><h4>Hotel Booking Research Summary</h4><p><strong>Example finding:</strong> Show cancellation terms before payment.</p><p><strong>Next step:</strong> Test whether travellers can locate the cancellation terms before they commit.</p></div><div class="uxp-actions"><a class="uxp-btn uxp-download" href="sample-hotel-booking-report.pdf" download>Download PDF</a>'+button('Restart walkthrough','dashboard','subtle')+'</div>',
  };

  let current = 'dashboard';
  const history = [];
  const render = (focus = false) => {
    const index = steps.indexOf(current);
    const capture = captures[current];
    const section = capture ? '<figure class="uxp-capture"><img src="'+capture.src+'" alt="'+capture.alt+'">'+capture.hotspots.map(h => '<button class="uxp-hotspot" type="button" data-to="'+h.to+'" style="left:'+h.x+'%;top:'+h.y+'%;width:'+h.w+'%;height:'+h.h+'%" aria-label="'+h.label+'"></button>').join('')+'</figure>' : screens[current]();
    root.innerHTML = '<div class="uxp-shell"><div class="uxp-top"><span class="uxp-mark" aria-hidden="true">✦</span><span>UX Research Studio</span><span class="uxp-demo">Demo workspace</span></div><div class="uxp-layout"><nav class="uxp-nav" aria-label="Prototype screens">'+['dashboard','overview','analysis','findings','reports'].map(id => '<button type="button" data-to="'+id+'"'+(id===current||(current==='preview'&&id==='reports')?' aria-current="step"':'')+'>'+labels[id]+'</button>').join('')+'</nav><div class="uxp-main" tabindex="-1">'+section+'</div></div><div class="uxp-footer"><button type="button" class="uxp-btn subtle" data-back'+(!history.length?' disabled':'')+'>Back</button><span>'+(index<0?'Optional step':('Step '+(index+1)+' of '+steps.length))+' · '+labels[current]+'</span><button type="button" class="uxp-btn subtle" data-restart>Restart</button></div></div>';
    if (focus) root.querySelector('.uxp-main').focus({preventScroll: true});
  };
  root.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control || !root.contains(control)) return;
    const previous = current;
    if (control.hasAttribute('data-back')) current = history.pop() || 'dashboard';
    else if (control.hasAttribute('data-restart')) { history.length = 0; current = 'dashboard'; }
    else if (screens[control.dataset.to] && control.dataset.to !== current) { history.push(current); current = control.dataset.to; }
    if (current !== previous || control.hasAttribute('data-restart')) render(true);
  });
  render();
})();
