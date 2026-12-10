(() => {
  const $ = id => document.getElementById(id);
  const boot = $('bootScreen');
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (boot) {
    if (sessionStorage.getItem('nexus-booted') || reduceQuery.matches) boot.remove();
    else window.addEventListener('load', () => window.setTimeout(() => { boot.classList.add('boot-done'); sessionStorage.setItem('nexus-booted','1'); window.setTimeout(() => boot.remove(), 650); }, 850), {once:true});
  }

  // Fictional, local-only terminal. It does not run operating-system commands.
  const backdrop = $('terminalBackdrop'), output = $('terminalOutput'), input = $('terminalInput');
  const openTerminal = () => { backdrop.hidden = false; document.body.classList.add('modal-open'); input.focus(); };
  const closeTerminal = () => { backdrop.hidden = true; document.body.classList.remove('modal-open'); $('terminalOpen')?.focus(); };
  $('terminalOpen')?.addEventListener('click', openTerminal);
  $('terminalClose')?.addEventListener('click', closeTerminal);
  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeTerminal(); });
  const history = []; let historyIndex = 0;
  const print = (value, cls='') => { const p=document.createElement('p'); if(cls) p.className=cls; p.textContent=value; output.append(p); output.scrollTop=output.scrollHeight; };
  const commands = {
    help: () => 'COMMANDS: help · about · whoami · theme · matrix · secret · joke · archive · clear · exit',
    about: () => 'NEXUS is a player-built universe. This terminal is a fictional site feature, not a real system shell.',
    whoami: () => `RECRUIT: ${localStorage.getItem('nexus-callsign') || 'UNKNOWN'} // STATUS: VISITOR // ACCESS: LIMITED`,
    theme: () => `ACTIVE THEME: ${(document.documentElement.dataset.theme || 'chaos').toUpperCase()} // Change it with the theme selector in the navigation.`,
    matrix: () => { document.body.classList.add('matrix-flash'); setTimeout(()=>document.body.classList.remove('matrix-flash'),1500); return 'VISUAL FILTER ENABLED. No data was harmed.'; },
    secret: () => { unlockArchive(); return 'SIGNAL FOUND: SYSTEM-NULL was here before the first login. Check the archive.'; },
    joke: () => ['ERROR 418: I am a teapot. Please insert coffee.','Your GPU called. It wants hazard pay.','SYSTEM: motivation.exe not found. Try snacks.','Ping is temporary. The potato is eternal.'][Math.floor(Math.random()*4)],
    archive: () => { unlockArchive(); return 'ARCHIVE ACCESS UPDATED. Restricted files have been revealed.'; },
    clear: () => { output.innerHTML=''; return ''; },
    exit: () => { closeTerminal(); return ''; }
  };
  function unlockArchive(){ document.querySelectorAll('.archive-locked').forEach(el=>el.classList.add('archive-unlocked')); }
  $('terminalForm')?.addEventListener('submit', e => { e.preventDefault(); const raw=input.value.trim(); if(!raw)return; const cmd=raw.toLowerCase().split(/\s+/)[0]; history.push(raw);historyIndex=history.length; print(`recruit@nexus:~$ ${raw}`,'terminal-command'); if(commands[cmd]) { const result=commands[cmd](); if(result) print(result,'terminal-result'); } else print(`Command not found: ${cmd}. Type help for the available fictional commands.`,'terminal-error'); input.value=''; });
  input?.addEventListener('keydown', e=>{ if(e.key==='ArrowUp'){e.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex]||'';} if(e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||'';} });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'){if(!backdrop.hidden)closeTerminal();if(!$('settingsBackdrop').hidden)closeSettings();} if(e.ctrlKey && e.key==='`'){e.preventDefault();backdrop.hidden?openTerminal():closeTerminal();} });

  // Settings are stored locally. Audio is opt-in and generated without external files.
  const settings = $('settingsBackdrop');
  const defaults = {sound:false,events:true,glow:true,motion:reduceQuery.matches};
  let prefs; try{prefs={...defaults,...JSON.parse(localStorage.getItem('nexus-settings')||'{}')};}catch{prefs=defaults;}
  const controls = {sound:$('soundSetting'),events:$('eventsSetting'),glow:$('glowSetting'),motion:$('motionSetting')};
  function applyPrefs(){Object.entries(controls).forEach(([k,el])=>{el.checked=!!prefs[k];});document.body.classList.toggle('no-cursor-glow',!prefs.glow);document.body.classList.toggle('reduced-effects',!!prefs.motion);localStorage.setItem('nexus-settings',JSON.stringify(prefs));}
  applyPrefs();
  $('settingsOpen')?.addEventListener('click',()=>{settings.hidden=false;document.body.classList.add('modal-open');});
  function closeSettings(){settings.hidden=true;document.body.classList.remove('modal-open');$('settingsOpen')?.focus();}
  $('settingsClose')?.addEventListener('click',closeSettings);
  settings?.addEventListener('click',e=>{if(e.target===settings)closeSettings();});
  Object.entries(controls).forEach(([k,el])=>el?.addEventListener('change',()=>{prefs[k]=el.checked;applyPrefs();if(k==='sound'&&prefs.sound)playAmbient();else if(k==='sound'&&!prefs.sound)stopAmbient();}));
  let audioCtx, ambientOsc, ambientGain;
  function playAmbient(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx ||= new AC();if(audioCtx.state==='suspended')audioCtx.resume();if(ambientOsc)return;ambientOsc=audioCtx.createOscillator();ambientGain=audioCtx.createGain();const filter=audioCtx.createBiquadFilter();ambientOsc.type='sine';ambientOsc.frequency.value=54;filter.type='lowpass';filter.frequency.value=110;ambientGain.gain.value=.012;ambientOsc.connect(filter).connect(ambientGain).connect(audioCtx.destination);ambientOsc.start();}catch{}}
  function stopAmbient(){if(ambientOsc){try{ambientOsc.stop();}catch{}ambientOsc=null;}}

  // Rare harmless visual anomalies; never interrupt controls or forms.
  const eventBox=$('cyberEvent'); const eventLines=['SIGNAL SPIKE DETECTED // probably just space weather.','SYSTEM-NULL: nice theme. questionable playlist.','NETWORK NOTICE: one potato has joined the lobby.','UNKNOWN PACKET: sending you +1 imaginary XP.'];
  if(!prefs.events || reduceQuery.matches) return;
  const scheduleEvent=()=>{const delay=45000+Math.random()*65000;setTimeout(()=>{if(prefs.events&&!document.hidden&&!backdrop.hidden&&settings.hidden){eventBox.textContent=eventLines[Math.floor(Math.random()*eventLines.length)];eventBox.classList.add('event-visible');setTimeout(()=>eventBox.classList.remove('event-visible'),4200);}scheduleEvent();},delay);};
  scheduleEvent();
})();
