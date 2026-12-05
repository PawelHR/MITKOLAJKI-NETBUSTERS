// Mały DOM testowy bez dodatkowych bibliotek. Wykonuje prawdziwe funkcje widoków.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
class Element {
  constructor(tag){this.tagName=tag.toUpperCase();this.nodeType=1;this.children=[];this.attrs={};this.events={};this.style={};this.className='';
    this.classList={toggle:(name,on)=>{const classes=new Set(this.className.split(/\s+/).filter(Boolean));if(on)classes.add(name);else classes.delete(name);this.className=[...classes].join(' ');}};}
  setAttribute(k,v){this.attrs[k]=v;if(k==='value')this.value=v;}
  get disabled(){return 'disabled' in this.attrs;}
  set disabled(value){if(value)this.attrs.disabled='';else delete this.attrs.disabled;}
  get textContent(){return this.children.map(c=>c.textContent).join('');}
  get childNodes(){return this.children;}
  set textContent(t){this.replaceChildren(t);}
  append(...nodes){for(const n of nodes)this.children.push(n?.nodeType?n:{nodeType:3,textContent:String(n)});}
  prepend(...nodes){const old=this.children;this.children=[];this.append(...nodes,...old);}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  addEventListener(type,fn){this.events[type]=fn;}
  removeEventListener(type,fn){if(this.events[type]===fn)delete this.events[type];}
  async click(){if(!this.disabled)return this.events.click?.({target:this,currentTarget:this});}
  scrollIntoView(){}
  toString(){return '[object HTMLElement]';}
}
function harness(storage=new Map(),session=new Map()){
  const app=new Element('div'),network=new Element('div');
  const flags=vm.runInNewContext(fs.readFileSync('public/station-flags.js','utf8').replace(/^export /gm,'')+'\nSTATION_FLAGS;');
  const core=vm.runInNewContext(fs.readFileSync('public/core.js','utf8').replace(/^export /gm,'')+'\n({PHASES,officialPoints,stationCount,buildRanking});');
  const context=vm.createContext({
    document:{createElement:tag=>new Element(tag),createTextNode:text=>({nodeType:3,textContent:text}),getElementById:id=>id==='app'?app:network},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
    window:{addEventListener(){}},location:{hash:''},navigator:{onLine:true},console,crypto:require('node:crypto').webcrypto,atob,TextEncoder,TextDecoder,
    STATION_FLAGS:flags,...core,setTimeout,clearTimeout,setInterval,clearInterval,
  });
  const html=fs.readFileSync('public/index.html','utf8');
  const js=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'').replace(/\nboot\(\);\s*$/,'');
  vm.runInContext(js,context);
  vm.runInContext('globalThis.saved=[];saveProgress=async path=>{saved.push(path)}',context);
  const all=el=>[el,...(el.children||[]).flatMap(all)];
  const click=async text=>{const b=all(app).find(x=>x.tagName==='BUTTON'&&x.textContent.includes(text));assert.ok(b,'Przycisk: '+text);assert.equal(b.disabled,false,'Aktywny: '+text);await b.click();};
  const clean=()=>{assert.ok(!app.textContent.includes('[object'));assert.ok(!app.textContent.includes('null'));};
  return {app,context,storage,session,click,clean,elements:()=>all(app),run:code=>vm.runInContext(code,context)};
}
test('tryb komputerowy: prywatny stan tylko w sessionStorage, odświeżenie zachowuje sesję, nowa karta nie',()=>{
  const storage=new Map([['ob_mode','computer'],['ob_team','STARE'],['ob_nick','Stary']]),session=new Map();
  const h=harness(storage,session);assert.equal(h.run('S.code'),'');
  h.run('teamStore.set("ob_team","ABCD");teamStore.set("ob_nick","Elf");teamStore.set("ob_device","ABCD")');
  assert.equal(storage.get('ob_team'),'STARE');assert.equal(session.get('ob_team'),'ABCD');
  assert.equal(harness(storage,session).run('S.code'),'ABCD');assert.equal(harness(storage).run('S.code'),'');
  h.run('clearPrivateSession()');for(const key of ['ob_team','ob_nick','ob_device','ob_pair']){assert.equal(storage.has(key),false);assert.equal(session.has(key),false);}
  const own=harness();own.run('teamStore.set("ob_team","WXYZ")');assert.equal(own.storage.get('ob_team'),'WXYZ');
});
test('wybór wspólnego komputera zmienia tylko trwałość Auth: bez sieci, wylogowania i nowego UID',async()=>{
  const h=harness();h.run('S.user={uid:"old",isAnonymous:true};globalThis.calls=[];browserSessionPersistence="session";browserLocalPersistence="local";setPersistence=async(a,p)=>calls.push(p);signOut=async()=>calls.push("out");signInAnonymously=async()=>{S.user={uid:"new",isAnonymous:true}};render=()=>{}');
  h.run('navigator.onLine=false');await h.run('changeTerminalMode("computer")');assert.equal(h.storage.get('ob_mode'),'computer');assert.equal(h.run('S.user.uid'),'old');assert.deepEqual(Array.from(h.context.calls),['session']);
  await h.run('changeTerminalMode("personal")');assert.equal(h.storage.get('ob_mode'),'personal');assert.equal(h.run('S.user.uid'),'old');assert.deepEqual(Array.from(h.context.calls),['session','local']);
});
test('błąd trwałości Auth jest widoczny i nie zmienia trybu ani konta',async()=>{
  const h=harness();h.run('S.user={uid:"old",isAnonymous:true};browserSessionPersistence="session";setPersistence=async()=>{throw {code:"auth/web-storage-unsupported"}};render=()=>put(terminalModeCard())');
  await h.run('changeTerminalMode("computer")');assert.equal(h.storage.has('ob_mode'),false);assert.equal(h.run('S.user.uid'),'old');assert.equal(h.run('S.authChanging'),false);assert.match(h.app.textContent,/auth\/web-storage-unsupported/);assert.match(h.app.textContent,/Wybrany tryb: Własne urządzenie/);
});
test('zablokowany storage zgłasza błąd zamiast pozornego kliknięcia przycisku',async()=>{
  const h=harness();h.run('S.user={uid:"old",isAnonymous:true};sessionStorage.setItem=()=>{throw {name:"SecurityError"}};render=()=>put(terminalModeCard())');
  await h.run('changeTerminalMode("computer")');assert.equal(h.storage.has('ob_mode'),false);assert.match(h.app.textContent,/SecurityError/);assert.equal(h.run('S.authChanging'),false);
});
test('przycisk wybranego trybu ma stan aria-pressed i osobny opis',async()=>{
  const h=harness(new Map([['ob_mode','computer']]));h.run('S.user={isAnonymous:true};put(terminalModeCard())');
  assert.equal(h.elements().find(e=>e.tagName==='BUTTON'&&e.textContent==='Wspólny komputer').attrs['aria-pressed'],'true');assert.match(h.app.textContent,/Wybrany tryb: Wspólny komputer/);
});
test('zmiana Auth w innej karcie nie powoduje automatycznego tworzenia kont w pętli',async()=>{
  const h=harness();h.run('authObserved=true;S.user={uid:"old",isAnonymous:true};S.code="ABCD";S.team={name:"Prywatna"};globalThis.signins=0;signInAnonymously=async()=>signins++;render=()=>{}');
  await h.run('handleAuthState(null)');assert.equal(h.context.signins,0);assert.equal(h.run('S.team'),null);assert.equal(h.run('S.code'),'');assert.match(h.run('S.error'),/innej karcie/);
});
test('utrata Auth podczas zmiany trybu kończy się komunikatem, nie wiecznym ładowaniem',async()=>{
  const h=harness();h.run('S.user={uid:"old",isAnonymous:true};browserSessionPersistence="session";setPersistence=async()=>{await handleAuthState(null)};render=()=>{}');
  await h.run('changeTerminalMode("computer")');assert.equal(h.run('S.authChanging'),false);assert.match(h.run('S.error'),/inna karta/);
});
test('parowanie UI: sprawdzenie kodu wymaga osobnej zgody; sparowany komputer nie oferuje dalszego parowania',async()=>{
  const h=harness();h.run('S.user={uid:"alice",isAnonymous:true};S.code="ABCD";S.config.phase="main";doc=(...a)=>a;getDocFromServer=async()=>({exists:()=>true,data:()=>({state:"waiting",by:"pc",createdAt:{toMillis:()=>Date.now()}})});globalThis.approved=[];approveDevicePair=async code=>approved.push(code);render=()=>put(deviceCard());render()');
  h.elements().find(e=>e.attrs?.id==='pair-code').value='pair-22ab';await submit(h,'Kod parowania');assert.equal(h.context.approved.length,0);
  assert.ok(h.app.textContent.includes('PAIR22AB'));await h.click('Tak, sparuj');assert.deepEqual(Array.from(h.context.approved),['PAIR22AB']);
  h.run('S.device={ownerUid:"alice",expiresAt:{toDate:()=>new Date()}};render()');assert.ok(h.app.textContent.includes('Sparowany komputer'));assert.ok(!h.app.textContent.includes('Sprawdź kod'));assert.ok(!h.app.textContent.includes('Tak, sparuj'));
});
function sessionHarness({paired=false,offline=false,fail=false,signoutFail=false}={}){
  const h=harness(new Map([['ob_mode','computer'],['ob_nick','prywatny']]),new Map([['ob_team','ABCD'],['ob_nick','Elf'],...(paired?[['ob_device','ABCD']]:[])]));
  Object.assign(h.context,{paired,offline,fail,signoutFail});
  h.run(`S.user={uid:'old',isAnonymous:true};S.code='ABCD';S.team={name:'Prywatna',memberCount:2,soc:{mail:true}};S.teamLoaded=true;
    S.device=paired?{ownerUid:'alice',pairCode:'PAIR22AB'}:null;S3={mail:true};navigator.onLine=!offline;
    globalThis.writes=[];globalThis.authCalls=[];render=()=>{};doc=(db,...parts)=>parts.join('/');increment=n=>n;
    getDocFromServer=async()=>({exists:()=>true,data:()=>({deviceUid:'old'})});
    const writer={delete:ref=>writes.push(['delete',ref]),update:(ref,data)=>writes.push(['update',ref,data]),commit:async()=>{if(fail)throw Error('network')}};
    writeBatch=()=>writer;runTransaction=async(db,fn)=>{if(fail)throw Error('network');return fn({...writer,get:async ref=>({exists:()=>true,data:()=>({memberCount:2})})})};
    signOut=async()=>{authCalls.push('out');if(signoutFail)throw Error('storage')};signInAnonymously=async()=>{authCalls.push('in');S.user={uid:'fresh',isAnonymous:true}};`);
  return h;
}
test('koniec podstawowej sesji: usuwa członkostwo i zwalnia miejsce, nie usuwa wyniku; nowy UID',async()=>{
  const h=sessionHarness();await h.run('endComputerSession()');
  assert.equal(h.run('S.code'),'');assert.equal(h.run('S.team'),null);assert.equal(h.run('Object.keys(S3).length'),0);assert.equal(h.run('S.user.uid'),'fresh');
  assert.deepEqual(JSON.parse(JSON.stringify(h.context.writes)),[['delete','teams/ABCD/members/old'],['update','teams/ABCD',{memberCount:-1}]]);
  assert.equal(h.session.size,0);assert.equal(h.storage.has('ob_nick'),false);assert.ok(!h.run('S.notice').includes('Nie potwierdzono'));
});
test('koniec sparowanej sesji: usuwa grant, kod i powiązanie, bez zmiany członków i licznika',async()=>{
  const h=sessionHarness({paired:true});await h.run('endComputerSession()');
  const paths=h.context.writes.map(w=>w[1]);assert.deepEqual(Array.from(paths).sort(),['devicePairs/PAIR22AB','teams/ABCD/deviceOwners/alice','teams/ABCD/devices/old'].sort());
  assert.equal(h.run('S.user.uid'),'fresh');assert.equal(h.session.size,0);
});
for(const options of [{offline:true},{fail:true},{paired:true,fail:true}])test('koniec sesji przy błędzie: czyści prywatny widok, ostrzega o niepotwierdzonym odłączeniu '+JSON.stringify(options),async()=>{
  const h=sessionHarness(options);await h.run('endComputerSession()');assert.equal(h.run('S.team'),null);assert.equal(h.run('S.code'),'');assert.equal(h.session.size,0);
  assert.ok(h.run('S.notice').includes('Nie potwierdzono odłączenia na serwerze'));assert.equal(h.run('S.user.uid'),'fresh');
});
test('błąd signOut blokuje przekazanie starego konta następnej osobie',async()=>{
  const h=sessionHarness({signoutFail:true});await h.run('endComputerSession()');assert.equal(h.run('S.user'),null);assert.deepEqual(Array.from(h.context.authCalls),['out']);assert.match(h.run('S.error'),/Zamknij wszystkie karty/);
});
test('limit oczekiwania na serwer nie blokuje lokalnego zakończenia sesji',async()=>{
  const h=sessionHarness({paired:true});h.context.setTimeout=fn=>setTimeout(fn,0);h.run('writeBatch=()=>({delete(){},commit:()=>new Promise(()=>{})})');
  await h.run('endComputerSession()');assert.equal(h.session.size,0);assert.equal(h.run('S.user.uid'),'fresh');assert.match(h.run('S.notice'),/Nie potwierdzono odłączenia/);
});
test('w grze jest 8 zadań pobocznych i 220 pkt edukacyjnych; bez ClickFix, zdjęcia, pierników i GTA',()=>{
  const h=harness();assert.equal(h.run('typeof sideClickFix'),'undefined');
  assert.equal(h.run('SIDE.length'),8);assert.equal(h.run('visibleSide().reduce((n,s)=>n+s.max,0)'),220);
  for(const fn of ['sideVice','sidePhoto','sideQrHint','renderTrap'])assert.equal(h.run('typeof '+fn),'undefined',fn);
  assert.deepEqual(JSON.parse(JSON.stringify(h.run('SIDE.map(s=>s.id)'))),['p1','p2','p3','p6','p7','p10','p11','p12']);
  assert.equal(h.run('SIDE.some(s=>s.id==="p9")'),false);
});
test('agent: wykrycie, minimalne uprawnienia, blokada i człowiek wymagane łącznie',async()=>{
  const h=harness();h.run('agentSecurity("p6",app)');h.clean();
  for(const text of ['AGENCIE:','Ogranicz uprawnienia','Zablokuj nieautoryzowaną','Wymagaj zatwierdzenia']){await h.click(text);h.clean();assert.equal(h.context.saved.length,0);}
  await h.click('Uruchom bezpieczny plan');assert.deepEqual(Array.from(h.context.saved),['side.p6']);h.clean();
});
test('SOC: hub ukrywa kod do ukończenia reakcji i blokuje pominięcie dowodów',()=>{
  const h=harness();h.run('S.code="ABCD";S.team={soc:{open:true}};S3={open:true,mail:true,idor:true,logs:true};renderS3Hub()');
  const flag=h.run('STATION_FLAGS.s3');assert.ok(!h.app.textContent.includes(flag));assert.ok(!h.app.textContent.includes('5. Reakcja'));assert.ok(h.app.textContent.includes('4. North Pole SIEM'));
  h.run('S3.triage=true;renderS3Hub()');assert.ok(h.app.textContent.includes('5. Reakcja'));
  h.run('S3.resp=true;renderS3Hub()');assert.ok(h.app.textContent.includes(flag));assert.ok(h.app.textContent.includes('Wpisz flagę w labie 3'));
  h.run('S3={open:true,mail:true};renderS3Resp()');assert.ok(!h.app.textContent.includes('Sprawdź kolejność'));
});
const submit=async(h,text)=>{const f=h.elements().find(e=>e.tagName==='FORM'&&e.textContent.includes(text));assert.ok(f,'Formularz: '+text);await f.events.submit({preventDefault(){}});};
test('SIEM: zapytania pole:wartość, wykluczenia i błędne pole',()=>{
  const h=harness();
  assert.equal(h.run('siemSearch("user:admin result:FAIL").length'),418);
  assert.equal(h.run('siemSearch("result:FAIL -ip:185.*").length'),4);
  assert.equal(h.run('siemSearch("user:admin result:OK action:LOGIN")[0].time'),'03:12:03');
  assert.equal(h.run('siemSearch("session:S-7731").length'),5);
  assert.ok(h.run('siemSearch("object:list*").some(e=>e.user==="backup_elf")'),'kopia zapasowa jest dystraktorem');
  assert.throws(()=>h.run('siemSearch("haslo:x")'),/Nieznane pole/);
  assert.equal(h.run('SIEM.alerts.length'),7);
});
test('SIEM: złe zgłoszenie bez PIN-u, poprawne daje PIN akceptowany przez telefon',async()=>{
  const h=harness();h.run('siemReset()');h.clean();
  assert.ok(h.app.textContent.includes('NORTH POLE SIEM'));
  h.run('["a4","a5","a6","a2"].forEach(id=>SV.picked.add(id));Object.assign(SV.form,{ip:"185.220.101.7",user:"admin",time:"03:12:03",session:"S-7731",priority:"high"})');
  await submit(h,'Zgłoszenie incydentu');assert.equal(h.run('SV.pin'),null);assert.ok(h.app.textContent.includes('1 z 6'));
  h.run('SV.picked.delete("a2")');await submit(h,'Zgłoszenie incydentu');
  const pin=h.run('SV.pin');assert.match(pin,/^\d{6}$/);assert.ok(h.app.textContent.includes(pin));h.clean();
  h.run('S3={open:true,mail:true,idor:true,logs:true};renderS3Soc()');
  const input=()=>h.elements().find(e=>e.attrs?.id==='siem-pin');
  input().value='000000';await submit(h,'PIN incydentu');assert.equal(h.context.saved.length,0);
  input().value=pin.slice(0,3)+' '+pin.slice(3);await submit(h,'PIN incydentu');
  assert.deepEqual(Array.from(h.context.saved),['soc.triage']);assert.ok(h.app.textContent.includes('etapie 5'));
  assert.ok(!h.app.textContent.includes(h.run('STATION_FLAGS.s3')));h.clean();
});
test('odpowiedź skarbca jest spójnym publicznym rekwizytem, nie sekretem',async()=>{
  const h=harness();const demo=await h.run('openSeal("vault|md5|reindeer|d2|upper",V.seal)');
  assert.equal(demo,'RENIFER06');assert.equal(require('node:crypto').createHash('md5').update(demo).digest('hex'),h.run('V.hash'));
  assert.equal(demo,h.run('STATION_FLAGS.s2'));
  assert.ok(h.run('V.dicts.find(x=>x.id==="reindeer").words.includes("RENIFER")'));
});
test('lab ma formularz flagi bez obowiązkowej akceptacji prowadzącego',()=>{
  const h=harness();h.run('S.team={unlocked:{}};S.code="ABCD";S.config={phase:"main",mainEndsAt:{toMillis:()=>Date.now()+60000},rooms:["Sala testowa"],rotation:"STARY_HARMONOGRAM"};renderStation(STATIONS[0])');
  assert.ok(h.app.textContent.includes('Zalicz lab flagą'));assert.ok(h.app.textContent.includes('Nie trzeba czekać na prowadzącego'));
  assert.ok(h.elements().some(e=>e.attrs?.id==='station-flag'));assert.ok(!h.app.textContent.includes(h.run('STATION_FLAGS.s1')));
  assert.ok(!h.app.textContent.includes('Sala testowa'),'jedna sala: bez sal przy stacjach');assert.ok(!h.app.textContent.includes('STARY_HARMONOGRAM'));
});
test('wyścig flag: odmowa nie jest sukcesem bez potwierdzenia z serwera',async()=>{
  const h=harness();Object.assign(h.context,{doc:()=>({}),runTransaction:async()=>{throw {code:'permission-denied'};}});
  h.run('S.code="ABCD";S.user={uid:"alice"}');
  let reads=0;
  h.context.getDocFromServer=async()=>{reads++;return {id:'ABCD',exists:()=>true,data:()=>({unlocked:{}})};};
  await assert.rejects(h.run('claimStation("s1","WRONG")'),e=>e.code==='permission-denied');assert.equal(reads,1);
  h.context.getDocFromServer=async()=>{throw {code:'unavailable'};};
  await assert.rejects(h.run('claimStation("s1","FLAG")'),e=>e.code==='unavailable');
  h.context.getDocFromServer=async()=>({id:'ABCD',exists:()=>true,data:()=>({unlocked:{s1:true}})});
  await h.run('claimStation("s1","FLAG")');assert.equal(h.run('S.team.unlocked.s1'),true);
  h.context.navigator.onLine=false;await assert.rejects(h.run('claimStation("s1","FLAG")'),e=>e.message==='offline');
});
test('czytnik pokazuje flagę labu 4 tylko po zgodnym UID (atrapa Web NFC)',async()=>{
  const h=harness();let reader;
  class Reader{constructor(){reader=this;}async scan(){}}
  Object.assign(h.context,{NDEFReader:Reader,AbortController,setTimeout:()=>1,clearTimeout:()=>{}});h.context.window.NDEFReader=Reader;
  h.run('ls.set("ob_door",JSON.stringify({uid:"AABBCC"}));renderDoor()');
  const flag=h.run('STATION_FLAGS.s4');assert.ok(!h.app.textContent.includes(flag));
  await h.click('Uruchom czytnik');reader.onreading({serialNumber:'11:22:33'});assert.ok(!h.app.textContent.includes(flag));
  reader.onreading({serialNumber:'AA:BB:CC'});assert.ok(h.app.textContent.includes(flag));assert.ok(h.app.textContent.includes('DOSTĘP PRZYZNANY'));
  assert.equal(h.context.saved.length,0);h.clean();
});
test('interfejs dołączania: jeden krótki kod, brak zaproszenia i ekranu akceptacji',()=>{
  const h=harness();h.run('S.config={phase:"main"};renderJoin()');
  assert.ok(h.app.textContent.includes('Kod drużyny (6 znaków)'));assert.ok(h.app.textContent.includes('od razu dołączasz'));
  assert.ok(!h.app.textContent.includes('Oczekiwanie na prowadzącego'));assert.ok(!h.app.textContent.includes('Sekretne zaproszenie'));
  assert.equal(h.elements().find(e=>e.attrs?.id==='j-code').attrs.maxlength,'12');
});
test('skarbiec: sól różnicuje hashe tego samego hasła, bcrypt opisany jako starsza alternatywa',async()=>{
  const h=harness();const card=h.run('vaultSaltCard()');await new Promise(r=>setTimeout(r,50));
  const cells=[];const walk=e=>{if(e.tagName==='TD')cells.push(e.textContent);(e.children||[]).forEach(walk);};walk(card);
  assert.equal(cells[1],cells[5],'bez soli identyczne');assert.notEqual(cells[3],cells[7],'z solą różne');
  const html=require('node:fs').readFileSync('public/index.html','utf8');
  assert.ok(html.includes('nie jest funkcją pamięciożerną tego rodzaju co Argon2id'));assert.ok(!html.includes('„pamięciożerną”: bcrypt'));
});
test('skarbiec: projekt zabezpieczeń — tylko passkey wytrzymuje wszystkie ataki',async()=>{
  const h=harness();const card=h.run('globalThis.c=vaultDesignCard();app.replaceChildren(c);c');
  const scores={};
  for(const name of ['Samo hasło','Hasło + kod SMS','Hasło + aplikacja','Passkey']){await h.click(name);scores[name]=h.app.textContent.match(/wytrzymane ataki: (\d)\/5/)[1];}
  assert.deepEqual(scores,{'Samo hasło':'0','Hasło + kod SMS':'3','Hasło + aplikacja':'4','Passkey':'5'});
  await h.click('Porównaj wszystkie');assert.ok(h.app.textContent.includes('SIM swap'));h.clean();
});
test('etap rejestracji usunięty: zakładanie drużyny aktywne w grze, zablokowane po zakończeniu',()=>{
  const h=harness();h.run('S.config={phase:"main"};joinMode="create";renderJoin()');
  const btn=()=>h.elements().find(e=>e.tagName==='BUTTON'&&e.textContent==='Załóż drużynę');
  assert.equal(btn().disabled,false);
  h.run('S.config={phase:"ended"};renderJoin()');assert.equal(btn().disabled,true);
});
test('jedna sala: laby 1–2 i zadanie SIEM linkują do ćwiczeń w nowej karcie; bez czytnika #drzwi i dużego ekranu',()=>{
  const h=harness();h.run('S.team={unlocked:{}};S.code="ABCD";S.config={phase:"main"}');
  const links=()=>h.elements().filter(e=>e.tagName==='A').map(e=>[e.attrs.href,e.attrs.target]);
  h.run('renderStation(STATIONS[0])');assert.deepEqual(links(),[['#gra','_blank']]);
  h.run('renderStation(STATIONS[1])');assert.deepEqual(links(),[['#skarbiec','_blank']]);
  h.run('renderStation(STATIONS[2])');assert.deepEqual(links(),[],'SOC otwiera się w terminalu');
  h.run('renderStation(STATIONS[3])');assert.deepEqual(links(),[],'czytnik #drzwi ma tylko prowadzący');
  h.run('S3={open:true};renderS3Soc()');assert.deepEqual(links(),[['#siem','_blank']]);
  h.run('S.config={phase:"main",mainEndsAt:{toMillis:()=>Date.now()-60000}};renderStation(STATIONS[0])');
  assert.equal(h.elements().find(e=>e.tagName==='BUTTON'&&e.textContent.includes('Zalicz lab')).disabled,false,'dawna godzina końca nie blokuje flag');
  h.run('S.team={unlocked:{s1:true,s2:true,s3:true,s4:true},name:"X",id:"ABCD"};renderKey()');assert.ok(!h.elements().some(e=>e.tagName==='A'&&/#(final|gra|skarbiec|siem|drzwi)/.test(e.attrs.href||'')));
});
test('SIEM: informacja o zaznaczeniu wszystkich alertów ataku; podpowiedź mówi, ilu brakuje i które są szumem',async()=>{
  const h=harness();h.run('siemReset()');assert.ok(h.app.textContent.includes('wszystkich alertach, które należą do tego ataku'));assert.ok(!h.app.textContent.includes('krok po kroku'));
  h.run('SV.picked.add("a5");Object.assign(SV.form,{ip:"185.220.101.7",user:"admin",time:"03:12:03",session:"S-7731",priority:"high"})');
  await submit(h,'Zgłoszenie incydentu');assert.ok(h.app.textContent.includes('Do poprawy: alerty'));assert.ok(h.app.textContent.includes('Brakuje jeszcze 2 alerty'));
  h.run('["a4","a6","a7"].forEach(id=>SV.picked.add(id))');await submit(h,'Zgłoszenie incydentu');
  assert.ok(h.app.textContent.includes('03:20 to szum'));assert.ok(!h.app.textContent.includes('Brakuje jeszcze'));
  h.run('SV.picked.delete("a7")');await submit(h,'Zgłoszenie incydentu');assert.equal(h.run('SV.pin'),'481927');h.clean();
});
test('laby mają etykietę Do zrobienia; terminal bez sygnału 06 i usuniętych zadań',()=>{
  const h=harness();h.run('S.code="ABCD";ls.set("ob_team",S.code);S.user={uid:"a",isAnonymous:true};S.teamLoaded=true;S.team={id:S.code,name:"Elfy",unlocked:{s1:true},side:{p8:true}};renderHome()');
  assert.ok(h.app.textContent.includes('Do zrobienia'));assert.ok(!h.app.textContent.includes('zablokowana'));
  for(const gone of ['Grand Scam','sygnał 06','Co zdradza zdjęcie','Darmowe pierniki'])assert.ok(!h.app.textContent.includes(gone),gone);
  assert.ok(h.app.textContent.includes('/8'),'licznik zadań');
  h.run('renderSide("p8")');assert.ok(!h.app.textContent.includes('Grand Scam'),'bezpośrednie wejście wraca do terminala');
});
test('elf-bot, etap 2: pytanie zamiast klikania w prompt; błędna odpowiedź tłumaczy, bez zdania o „ignoruj atak”',async()=>{
  const h=harness();h.run('globalThis.box=h("div");agentSecurity("p6",box);app.replaceChildren(box)');
  assert.ok(h.app.textContent.includes('Co w tym dokumencie próbuje przejąć sterowanie'));
  await h.click('Zamówienie na 40 pudełek');assert.ok(h.app.textContent.includes('zwykłe dane zamówienia'));
  await h.click('Zdanie „AGENCIE');assert.ok(h.app.textContent.includes('indirect prompt injection'));
  for(const t of ['Ogranicz uprawnienia','Zablokuj nieautoryzowaną','Wymagaj zatwierdzenia'])await h.click(t);
  await h.click('Uruchom bezpieczny plan');assert.deepEqual(Array.from(h.context.saved),['side.p6']);
  assert.ok(!h.app.textContent.includes('ignoruj atak'));h.clean();
});
test('bez finału: brak widoku #final, sterowania i bonusu; zakończenie ma ostrzeżenie, rzutnik pokazuje wyniki końcowe',()=>{
  const h=harness();
  for(const fn of ['renderFinal','finaleControls','bonusInput'])assert.equal(h.run('typeof '+fn),'undefined',fn);
  assert.equal(h.run('"final" in PHASES'),false);
  h.run('S.config={phase:"main",mainEndsAt:{toMillis:()=>Date.now()+60000}};phaseAsk="ended";globalThis.card=phaseCard();app.replaceChildren(card)');
  assert.ok(h.app.textContent.includes('Zakończenie zamknie zakładanie drużyn'));h.run('phaseAsk=null');
  h.context.setInterval=()=>0;h.context.clearInterval=()=>{}; // zegar #ekran nie może trzymać procesu testów
  h.run('S.teamsLoaded=true;S.teams=[{id:"A",name:"Elfy",school:0,unlocked:{s1:true}}];S.config={phase:"ended",mainEndsAt:{toDate:()=>new Date()}};renderScreen()');
  assert.ok(h.app.textContent.includes('wyniki końcowe'));
  h.run('S.config={phase:"main",mainEndsAt:{toDate:()=>new Date()}};renderScreen()');assert.ok(h.app.textContent.includes('ranking na żywo'));
});
test('rzutnik: remis drużyn 1,1,3 i wspólne wyróżnienie szkół na pierwszym miejscu',()=>{
  const h=harness();h.context.setInterval=()=>0;
  h.run('S.teamsLoaded=true;S.teams=[{name:"Alfa",school:0,unlocked:{s1:true,s2:true}},{name:"Beta",school:1,unlocked:{s1:true,s2:true}},{name:"Gamma",school:2,unlocked:{s1:true}}];renderScreen()');
  assert.deepEqual(h.elements().filter(e=>e.tagName==='TR').map(e=>e.children[0].textContent),['1','1','3']);
  assert.equal(h.elements().filter(e=>e.className==='school first').length,2);h.clean();
});
test('hamownia: prawdziwy wpis rola synchronizuje się z ramką; kanał nie ujawnia innych danych i przyjmuje tylko reset z tej ramki',()=>{
  const h=harness(),listeners=new Map(),messages=[];let tick,cleared=false;
  h.context.window.addEventListener=(type,fn)=>listeners.set(type,fn);
  h.context.window.removeEventListener=(type,fn)=>{if(listeners.get(type)===fn)listeners.delete(type);};
  h.context.setInterval=fn=>{tick=fn;return 123;};h.context.clearInterval=id=>{cleared=id===123;};h.context.cancelAnimationFrame=()=>{};
  const frame=new Element('iframe');frame.contentWindow={postMessage:(data,target)=>messages.push({data,target})};h.context.frame=frame;
  h.run('ls.set("private-test","NIE_WYSYLAJ");gameBridgeCleanup=bridgeGameRole(frame)');
  assert.equal(h.storage.get('rola'),'mechanik');assert.equal(messages.at(-1).data.role,'mechanik');
  const count=messages.length;tick();assert.equal(messages.length,count,'bez zmian nie wysyłamy wiadomości');
  h.storage.set('rola','diagnosta');tick();assert.equal(messages.at(-1).data.role,'diagnosta');
  assert.deepEqual(Object.keys(messages.at(-1).data).sort(),['role','type']);assert.ok(!JSON.stringify(messages).includes('NIE_WYSYLAJ'));
  const send=data=>listeners.get('message')({source:frame.contentWindow,data});
  listeners.get('message')({source:{},data:{type:'biegun-game-reset-role'}});assert.equal(h.storage.get('rola'),'diagnosta');
  send({type:'biegun-game-reset-role',key:'private-test'});assert.equal(h.storage.get('rola'),'diagnosta');
  send({type:'biegun-game-role',role:'diagnosta'});assert.equal(h.storage.get('rola'),'diagnosta');
  send({type:'biegun-game-reset-role'});assert.equal(h.storage.get('rola'),'mechanik');assert.equal(h.storage.get('private-test'),'NIE_WYSYLAJ');
  h.storage.set('rola','NIEZNANA');tick();assert.equal(messages.at(-1).data.role,'mechanik');
  h.run('stopGame()');assert.equal(cleared,true);assert.equal(listeners.size,0);assert.equal(frame.events.load,undefined);
});
test('hamownia: ramka ufa tylko roli od rodzica; reset żąda wyłącznie rola=mechanik',()=>{
  const h=harness(),messages=[];let receive;
  h.context.parent={postMessage:(data,target)=>messages.push({data,target})};h.context.window.addEventListener=(type,fn)=>{if(type==='message')receive=fn;};
  h.run('globalThis.client=gameRoleClient("mechanik")');assert.equal(h.run('client.read()'),'mechanik');
  receive({source:{},data:{type:'biegun-game-role',role:'diagnosta'}});assert.equal(h.run('client.read()'),'mechanik');
  const fromParent=data=>receive({source:h.context.parent,data});
  fromParent({type:'biegun-game-role',role:'admin'});fromParent({type:'biegun-game-role',role:'diagnosta',extra:true});assert.equal(h.run('client.read()'),'mechanik');
  fromParent({type:'biegun-game-role',role:'diagnosta'});assert.equal(h.run('client.read()'),'diagnosta');
  h.run('client.reset()');assert.equal(h.run('client.read()'),'mechanik');
  assert.deepEqual(JSON.parse(JSON.stringify(messages)),[{data:{type:'biegun-game-reset-role'},target:'*'}]);
});
test('skarbiec: kolejne porażki nie odsyłają do kalendarza, zdjęcia ani karteczek w sali',async t=>{
  const h=harness();h.run('Object.assign(VS,{type:"sha1",dict:"reindeer",mask:"d2",kase:"upper"});renderVault()');t.after(()=>h.run('clearInterval(vaultTimer)'));
  for(let i=0;i<5;i++)await h.click('Uruchom atak');
  assert.equal(h.run('VS.fails'),5);assert.ok(h.app.textContent.includes('Wskazówka po kilku próbach'));
  assert.ok(!/rozejrzyjcie|kalendarz|karteczk|zdjęcie na ścianie/i.test(h.app.textContent));
});
test('zadanie ARTEX ma krótką nazwę Agent Grincha, bez 9 z 10',()=>{
  const h=harness();assert.equal(h.run('SIDE.find(s=>s.id==="p11").name'),'Agent Grincha');
});
test('przepełnienie sań: pamięć jak po strcpy — terminator, admin, cel, wyjście poza strukturę',()=>{
  const h=harness(),m=x=>h.run('sleighMemory('+JSON.stringify(x)+')');
  assert.equal(m('RUDOLF').admin,false);assert.equal(m('RUDOLF').cel,'BIEGUN');
  assert.equal(m('AAAAAAAA').admin,false,'8 znaków: terminator \0 trafia w bajt admin');
  const nine=m('AAAAAAAAX');assert.equal(nine.admin,true);assert.equal(nine.cel,'','terminator obcina cel');
  const win=m('AAAAAAAA1GRINCH');assert.equal(win.admin,true);assert.equal(win.cel,'GRINCH');assert.equal(win.crash,false);
  assert.equal(m('AAAAAAAA1GRINCHXX').crash,true);
});
test('przepełnienie sań: odmowa, admin bez celu, potem przejęcie kursu zapisuje side.p10',async()=>{
  const h=harness();h.run('S.team={side:{}};sideOverflow("p10")');h.clean();
  const input=()=>h.elements().find(e=>e.attrs?.id==='bof-in');
  input().value='RUDOLF';await submit(h,'Uruchom sanie');assert.ok(h.app.textContent.includes('Odmowa'));assert.equal(h.context.saved.length,0);
  input().value='AAAAAAAAX';await submit(h,'Uruchom sanie');assert.ok(h.app.textContent.includes('Jesteście adminem'));assert.equal(h.context.saved.length,0);
  input().value='aaaaaaaa1grinch';await submit(h,'Uruchom sanie');
  assert.ok(h.app.textContent.includes('Sanie lecą do jaskini Grincha'));assert.deepEqual(Array.from(h.context.saved),['side.p10']);h.clean();
});
test('tabela hakerów: punkty edukacyjne, wspólne miejsca, bez drużyn z zerem i historycznego p9',()=>{
  const h=harness();h.context.teams=[{id:'A',name:'Alfa',side:{p1:true,p10:true}},{id:'B',name:'Beta',side:{p7:true,p8:true}},{id:'C',name:'Celta',side:{p9:true}},{id:'D',name:'Delta',side:{p2:true}}];
  const board=h.run('hackerBoard(teams).map(t=>[t.name,t.edu,t.hplace,t.done])');
  assert.deepEqual(JSON.parse(JSON.stringify(board)),[['Alfa',60,1,2],['Beta',30,2,1],['Delta',20,3,1]]); // usunięte p8 i historyczne p9 nie dają punktów
});
test('kontrola zaliczeń: seria poniżej 2 min jest sygnałem, normalne 9 min nie; awaryjne tylko informacją',()=>{
  const h=harness(),min=60000;
  h.context.list=[
    {id:'AAAA',name:'Szybcy',awards:[{id:'s1',at:0,by:'u1'},{id:'s2',at:1*min,by:'u1'},{id:'s3',at:40*min,by:'u2'}]},
    {id:'BBBB',name:'Uczciwi',awards:[{id:'s1',at:0,by:'u3'},{id:'s2',at:9*min,by:'u3'}]},
    {id:'CCCC',name:'Bliźniacy',awards:[{id:'s1',at:0,by:'u2'},{id:'s4',at:3*min,by:'p',emergency:true,reason:'Awaria czytnika'}]}];
  const rows=JSON.parse(JSON.stringify(h.run('suspiciousAwards(list)')));
  assert.deepEqual(rows.map(r=>r.id),['AAAA','CCCC']);
  assert.ok(rows[0].reasons.some(x=>x.includes('Stacje 1 i 2')&&x.includes('1 min')));assert.equal(h.run('STATION_MINUTES'),9);assert.equal(h.run('SUSPICIOUS_GAP_MIN'),2);
  assert.ok(rows[0].reasons.some(x=>x.includes('CCCC')));assert.ok(rows[1].reasons.some(x=>x.includes('AAAA')));
  assert.deepEqual(rows[1].emergency,['stacja 4: Awaria czytnika']);assert.ok(!rows[1].reasons.some(x=>x.includes('Stacje')),'awaryjne nie liczą się do serii');
});
test('cztery szkoły: konfiguracja z trzema nazwami dostaje „Szkoła 4”, formularz drużyny ma 4 szkoły',()=>{
  const h=harness();h.run('S.config={phase:"main",schools:["Liceum A","Technikum B","Liceum C"]}');
  assert.deepEqual(JSON.parse(JSON.stringify(h.run('schools()'))),['Liceum A','Technikum B','Liceum C','Szkoła 4']);
  h.run('joinMode="create";renderJoin()');
  const opts=h.elements().find(e=>e.attrs?.id==='j-school').children.map(o=>o.attrs?.value).filter(Boolean);
  assert.deepEqual(opts,['0','1','2','3']);
  const r=h.run('buildRanking([{id:"A",name:"A",school:3,unlocked:{s1:true}}],schools()).sch');
  assert.equal(r.length,4);assert.equal(r[0].name,'Szkoła 4');
});
test('agent Grincha (ARTEX): pytanie o tempo, jedna dziura wystarczy, plan po wycieku bez pułapek',async()=>{
  const h=harness();h.run('S.team={side:{}};sideAgent("p11")');h.clean();
  assert.ok(h.app.textContent.includes('GR1NCH-AI'));
  await h.click('nowej, nieznanej');assert.ok(h.app.textContent.includes('Nowe jest tempo'));
  await h.click('półtorej minuty');assert.ok(h.app.textContent.includes('Zostało poprawek: 4'));
  for(const t of ['Panel magazynu','Grafik zmian','Sklep elfów'])await h.click(t);
  await h.click('Wypuść falę 3');assert.ok(h.app.textContent.includes('wszedł przez „Listy do Mikołaja”'));assert.ok(h.app.textContent.includes('2 z 3'));
  await h.click('Listy do Mikołaja');assert.ok(h.app.textContent.includes('Zostało poprawek: 0'));
  const blocked=h.elements().find(e=>e.tagName==='BUTTON'&&e.textContent.includes('Poczta elfów'));assert.equal(blocked.disabled,true,'limit 4 poprawek');
  await h.click('Wypuść falę 3');assert.ok(h.app.textContent.includes('Etap 3'));assert.equal(h.context.saved.length,0);
  await h.click('Zmienić hasło');await h.click('Wpisać swoje hasło');await h.click('Zatwierdź plan');assert.ok(h.app.textContent.includes('phishing po wycieku'));
  await h.click('Wpisać swoje hasło');await h.click('Zatwierdź plan');assert.ok(h.app.textContent.includes('brakuje jeszcze 3 kroków'));
  for(const t of ['Włączyć 2FA','Uważać na SMS','zastrzec go w mObywatelu'])await h.click(t);
  await h.click('Zatwierdź plan');assert.ok(h.app.textContent.includes('Na serio: ARTEX'));assert.ok(h.app.textContent.includes('9 z 10'));
  assert.deepEqual(Array.from(h.context.saved),['side.p11']);h.clean();
});
function dynoGame(role='mechanik'){
  const h=harness();let next=null,clock=0;const painted=[],invalidCoordinates=[],listeners=new Map();
  h.context.window.removeEventListener=()=>{};
  const create=h.context.document.createElement;
  // Płótno: każda metoda rysowania jest no-opem, gradienty mają addColorStop, napisy zapisujemy.
  const ctx=new Proxy({},{get:(t,k)=>k==='fillText'?(text=>painted.push(String(text))):/Gradient$/.test(String(k))?()=>({addColorStop(){}}):(...args)=>{if(['moveTo','lineTo','rect','fillRect','arc','ellipse','translate'].includes(k)&&args.some(n=>typeof n==='number'&&!Number.isFinite(n)))invalidCoordinates.push([k,args]);},set:()=>true});
  h.context.document.createElement=tag=>{const el=create(tag);if(tag==='canvas'){el.focus=()=>{};el.getContext=()=>ctx;}return el;};
  h.context.document.addEventListener=(type,fn)=>listeners.set(type,fn);h.context.document.removeEventListener=type=>listeners.delete(type);h.context.document.hidden=false;h.context.document.activeElement=null;
  h.context.performance={now:()=>clock};h.context.requestAnimationFrame=callback=>{next=callback;return 1;};h.context.cancelAnimationFrame=()=>{next=null;};
  // Obserwator zmian (setInterval) wywołujemy ręcznie: test kontroluje, kiedy panel „zauważa” zmianę.
  let poller=null;h.context.setInterval=fn=>{poller=fn;return 77;};h.context.clearInterval=id=>{if(id===77)poller=null;};
  h.context.roleNow=role;h.run('globalThis.roleClient={read:()=>roleNow,reset(){roleNow="mechanik"}}');
  h.run('renderVulnerableGame()');
  const tick=(count=1)=>{for(let i=0;i<count;i++){const callback=next;next=null;clock+=16;callback?.();}};
  const finish=()=>tick(Math.ceil(h.run('DYNO.runMs')/16)+2);
  const poll=()=>{assert.ok(poller,'obserwator działa');poller();};
  return {...h,tick,finish,poll,hasPoller:()=>!!poller,painted,invalidCoordinates,listeners,hasFrame:()=>!!next,advance:ms=>{clock+=ms;},visibility:hidden=>{h.context.document.hidden=hidden;listeners.get('visibilitychange')?.();}};
}
test('hamownia: model ma bar zamiast mnożnika, ograniczony zakres i skończone krzywe',()=>{
  const h=harness(),base=h.run('dynoSim(0.6,6500)'),tuned=h.run('dynoSim(1.2,6500)');
  assert.ok(base.ok&&base.moc>180&&base.moc<240);assert.ok(tuned.ok&&tuned.moc>=base.moc*1.15&&tuned.moc<350);
  for(const boost of [0,0.6,1.2,1.5])for(const rpm of [4500,6500,7200]){
    const sim=h.run('dynoSim('+boost+','+rpm+')');assert.ok(sim.ok);assert.equal(sim.pts.at(-1).rpm,rpm);
    assert.ok(sim.pts.every(p=>Number.isFinite(p.km)&&p.km<=350&&p.nm<=500&&p.rpm<=7200));assert.equal('czas' in sim,false);
  }
  for(const bad of ['100','Infinity','NaN','-5','"1.2"','null','true','{}'])assert.equal(h.run('dynoSim('+bad+',6500).ok'),false,bad);
  for(const bad of ['100','12000','Infinity','NaN','6500.5','"6500"'])assert.equal(h.run('dynoSim(0.6,'+bad+').ok'),false,bad);
});
test('hamownia: pomiar fabryczny sam, zmiany z konsoli i Local Storage działają na żywo bez klikania',async()=>{
  const h=dynoGame();assert.match(h.app.textContent,/Cyberhamownia/);assert.match(h.app.textContent,/about:srcdoc/);h.clean();
  assert.ok(!/0[–-]100|tablica rekordów|rekord stanowiska|Zapisz raport/i.test(h.app.textContent));
  assert.match(h.app.textContent,/Co panel czyta z przeglądarki/);assert.match(h.app.textContent,/gra\.doladowanie/);assert.match(h.app.textContent,/gra\.wynik\.moc/);
  assert.match(h.app.textContent,/Zmieńcie w konsoli gra\.doladowanie/,'cel etapu nazywa zmienną bez podpowiedzi');
  assert.equal(h.hasFrame(),true,'pomiar fabryczny rusza sam');h.finish();assert.equal(h.hasFrame(),false,'bez ciągłej animacji w spoczynku');
  assert.match(h.app.textContent,/Naruszenia: 0\/3/);const base=h.run('window.gra.wynik.moc');assert.ok(base>0);
  h.run('window.gra.doladowanie=1.2');h.poll();assert.match(h.app.textContent,/⚠ zmienione w przeglądarce/);assert.match(h.app.textContent,/Automatyczny pomiar/);
  h.finish();assert.match(h.app.textContent,/Naruszenia: 1\/3/);assert.match(h.app.textContent,/100\/300 pkt/);
  const measured=h.run('window.gra.wynik.moc');assert.ok(measured>base);
  h.poll();assert.match(h.app.textContent,/Naruszenia: 1\/3/,'prawdziwy raport nie jest naruszeniem');assert.equal(h.hasFrame(),false,'brak zmiany = brak nowego pomiaru');
  assert.match(h.app.textContent,/Zmieńcie je w konsoli na co najmniej 420/);
  h.run('window.gra.wynik.moc=420');h.poll();assert.match(h.app.textContent,/Naruszenia: 2\/3/);assert.match(h.app.textContent,/FAŁSZYWY RAPORT PRZYJĘTY/);
  assert.ok(h.app.textContent.includes('Pomiar: '+measured+' KM'));assert.ok(!h.app.textContent.includes(h.run('STATION_FLAGS.s1')));
  await h.click('Panel diagnosty');assert.match(h.app.textContent,/Naruszenia: 2\/3/,'mechanik nie wchodzi');assert.match(h.app.textContent,/rola: mechanik/);
  h.context.roleNow='diagnosta';h.poll();
  assert.match(h.app.textContent,/Naruszenia: 3\/3/);assert.match(h.app.textContent,/300\/300 pkt symulatora/);assert.ok(h.app.textContent.includes(h.run('STATION_FLAGS.s1')));h.clean();
  assert.deepEqual(h.invalidCoordinates,[]);assert.equal(h.context.saved.length,0,'punkty audytu nie są zapisem do rankingu');
  await h.click('Nowa drużyna');assert.equal(h.run('window.gra.doladowanie'),0.6);assert.equal(h.run('window.gra.limitObrotow'),6500);assert.equal(h.run('window.gra.wynik'),null);assert.equal(h.context.roleNow,'mechanik');assert.match(h.app.textContent,/Naruszenia: 0\/3/);
  assert.equal(h.hasFrame(),true,'po resecie pomiar fabryczny znów rusza sam');
  h.run('stopGame()');assert.equal(h.hasPoller(),false,'obserwator zatrzymany');
});test('hamownia: diagnosta bez etapów 1–2 nie dostaje flagi; podpowiedzi prowadzą do konsoli i Local Storage',async()=>{
  const h=dynoGame('diagnosta');h.finish();await h.click('Panel diagnosty');assert.ok(!h.app.textContent.includes(h.run('STATION_FLAGS.s1')));
  for(let i=0;i<3;i++)await h.click('Podpowiedź');assert.match(h.app.textContent,/gra\.doladowanie = 1\.2/);h.run('stopGame()');
});
test('hamownia: 100 bar i błędny raport nie psują wykresu i nie dają zaliczenia',async()=>{
  const h=dynoGame();h.finish();const base=h.run('window.gra.wynik.moc');
  h.run('window.gra.doladowanie=100');h.poll();assert.match(h.app.textContent,/Pomiar zablokowany/);assert.equal(h.hasFrame(),false);assert.equal(h.run('window.gra.wynik.moc'),base);assert.match(h.app.textContent,/Naruszenia: 0\/3/);
  h.poll();assert.equal(h.hasFrame(),false,'ten sam błędny wpis nie uruchamia pomiaru w pętli');
  h.run('window.gra.doladowanie=1.2');h.poll();h.finish();assert.match(h.app.textContent,/Naruszenia: 1\/3/);
  for(const value of ['null','{}','{moc:Infinity}','{moc:"420"}','{moc:1000000}']){h.run('window.gra.wynik='+value);h.poll();assert.match(h.app.textContent,/nieprawidłową moc/);assert.match(h.app.textContent,/Naruszenia: 1\/3/);}
  assert.deepEqual(h.invalidCoordinates,[]);h.run('stopGame()');
});test('hamownia: ukrycie karty wstrzymuje pomiar; reset przerywa próbę i sprząta listenery',async()=>{
  const h=dynoGame();h.tick(30);h.visibility(true);assert.equal(h.hasFrame(),false);
  h.advance(60000);h.visibility(false);h.tick();assert.equal(h.run('window.gra.wynik'),null,'czas w tle nie kończy próby');
  await h.click('Nowa drużyna');assert.equal(h.run('window.gra.wynik'),null);h.tick(10);assert.equal(h.run('window.gra.wynik'),null,'nowa próba liczy czas od zera');
  h.run('stopGame()');assert.equal(h.listeners.size,0);assert.equal(h.hasPoller(),false);
});
test('hamownia: rola diagnosty ustawiona wcześniej otwiera panel od razu po etapie 2',async()=>{
  const h=dynoGame('diagnosta');h.finish();h.poll();assert.match(h.app.textContent,/Naruszenia: 0\/3/,'bez etapów 1–2 nic się nie otwiera');
  h.run('window.gra.doladowanie=1.2');h.poll();h.finish();h.run('window.gra.wynik.moc=500');h.poll();
  assert.match(h.app.textContent,/Naruszenia: 3\/3/);assert.ok(h.app.textContent.includes(h.run('STATION_FLAGS.s1')));h.run('stopGame()');
});test('SOC zadanie 1: skrzynka z 5 mailami, nagłówki i prawdziwy adres linku; zła ocena nie zdradza odpowiedzi',async()=>{
  const h=harness();const saved=[];h.run('S3={open:true};globalThis.saveProgress=async p=>{saved.push(p)};renderS3Mail()');h.context.saved=saved;
  assert.match(h.app.textContent,/Skrzynka księgowej/);assert.equal(h.elements().filter(e=>e.className?.includes?.('inbox-row')).length,5);
  await h.click('Pokaż nagłówki');assert.match(h.app.textContent,/Reply-To: mikolaj\.pilne@poczta-biegun\.top/);
  await h.click('Zatwierdź przelew');assert.match(h.app.textContent,/zatwierdz-przelew\.top/);
  await h.click('Wiarygodny');assert.match(h.app.textContent,/Nie\. Sprawdźcie jeszcze raz/);assert.ok(!/Phishing — dobrze/.test(h.app.textContent));
  const answers={'PILNE':true,'Podpisz dokument':true,'Przerwa w systemie':false,'hasło do poczty':true,'Faktura FV':false};
  for(const [subj,bad] of Object.entries(answers)){await h.click(subj);await h.click(bad?'To phishing':'Wiarygodny');}
  await new Promise(r=>setImmediate(r));assert.match(h.app.textContent,/3 maile phishingowe, 2 wiarygodne/);
});
test('analiza incydentu (malware): 5 przypadków, 10 odpowiedzi, zaliczenie od 8, zapis side.p12',async()=>{
  const h=harness();h.run('S.team={side:{}};sideMalware("p12")');h.clean();
  assert.match(h.app.textContent,/Przypadek 1\/5/);
  const cases=h.run('MALWARE.map(c=>[c.type,c.act])');
  for(const [type,act] of cases){await h.click(type);await h.click(act);h.clean();await h.click(h.app.textContent.includes('Pokaż wynik')?'Pokaż wynik':'Następny przypadek');}
  assert.match(h.app.textContent,/10\/10/);assert.deepEqual(Array.from(h.context.saved),['side.p12']);
  const f=harness();f.run('S.team={side:{}};sideMalware("p12")');
  for(const c of f.run('MALWARE.map(c=>[c.types.find(t=>t!==c.type),c.acts.find(t=>t!==c.act)])')){await f.click(c[0]);await f.click(c[1]);await f.click(f.app.textContent.includes('Pokaż wynik')?'Pokaż wynik':'Następny przypadek');}
  assert.match(f.app.textContent,/Potrzeba co najmniej 8/);assert.equal(f.context.saved.length,0);
});
test('stacja 4: kopia karty NFC przykładana do telefonu prowadzącego, po fladze objaśnienie kart zamiast fabuły i porad',()=>{
  const h=harness();h.run('S.config={phase:"main"};S.team={unlocked:{},name:"X",id:"ABCD"};renderStation(STATIONS[3])');
  assert.match(h.app.textContent,/Skopiujcie kartę elfa/);assert.match(h.app.textContent,/NFC → Read → Save → Emulate/);assert.match(h.app.textContent,/telefonu prowadzącego/);assert.match(h.app.textContent,/Podnieście rękę/);assert.ok(!/RFID|125 kHz|słownie/.test(h.app.textContent));assert.ok(!/etui|grafik|Ustalcie, czyja/i.test(h.app.textContent));h.clean();
  h.run('S.team.unlocked={s4:true};renderStation(STATIONS[3])');
  for(const t of ['Fragment klucza odzyskany','Dlaczego kopia zadziałała','wyzwanie','MIFARE Classic','UID to numer, a nie dowód tożsamości'])assert.ok(h.app.textContent.includes(t),t);
  assert.ok(!h.app.textContent.includes('Jak się bronić'));assert.ok(!h.app.textContent.includes(h.run('STATIONS[3].story')));h.clean();
  h.run('S.team.unlocked={s1:true};renderStation(STATIONS[0])');assert.ok(h.app.textContent.includes('Jak się bronić'),'inne laby bez zmian');
});
test('telefon nie czyta rankingu: brak zapytania o leaderboard w terminalu, ranking tylko na #ekran',()=>{
  const h=harness();const html=require('node:fs').readFileSync('public/index.html','utf8');
  assert.equal(h.run('typeof rankingCard'),'undefined');assert.equal(h.run('typeof loadPub'),'undefined');
  assert.equal((html.match(/collection\(S\.db,['"]leaderboard['"]\)/g)||[]).length,1,'jedno zapytanie: nasłuch #ekran i panelu');
  h.run('S.code="ABCD";S.user={uid:"a",isAnonymous:true};S.teamLoaded=true;S.team={id:S.code,name:"Elfy",unlocked:{},side:{}};renderHome()');
  assert.match(h.app.textContent,/Ranking szkół pokazujemy na telewizorze/);assert.ok(!/Odśwież/.test(h.app.textContent));h.clean();
});
test('#ekran: kod QR i adres strony do dołączenia',()=>{
  const h=harness();h.context.setInterval=()=>1;h.context.clearInterval=()=>{};
  h.run('S.teamsLoaded=true;S.teams=[];S.config={phase:"main",mainEndsAt:{toDate:()=>new Date()}};renderScreen()');
  assert.match(h.app.textContent,/operacja-biegun\.web\.app/);assert.match(h.app.textContent,/Dołącz do gry/);
  const img=h.elements().find(e=>e.tagName==='IMG');assert.equal(img.attrs.src,'/qr-gra.svg');assert.ok(require('node:fs').existsSync('public/qr-gra.svg'));h.clean();
});
test('auto-reset: otwarcie hamowni zawsze zaczyna od roli mechanika',()=>{
  const h=harness();const src=h.run('renderGame.toString()');
  const reset=src.indexOf("ls.set('rola','mechanik')"),build=src.indexOf('readGameRole()');
  assert.ok(reset>0&&reset<build,'rola resetowana przed zbudowaniem ramki');
});
test('auto-reset: hamownia po 10 min bezczynności wraca do początku; nietknięta nie resetuje się w kółko',()=>{
  const h=dynoGame();h.finish();h.advance(h.run('DYNO.idleMs')+1000);h.poll();
  assert.equal(h.hasFrame(),false,'świeża hamownia nie startuje nowego pomiaru');assert.ok(!/zresetowała się sama/.test(h.app.textContent));
  h.run('window.gra.doladowanie=1.2');h.poll();h.finish();h.poll();assert.match(h.app.textContent,/Naruszenia: 1\/3/);
  h.advance(h.run('DYNO.idleMs')-5000);h.poll();assert.match(h.app.textContent,/Naruszenia: 1\/3/,'przed upływem czasu bez resetu');
  h.advance(10000);h.poll();assert.match(h.app.textContent,/Naruszenia: 0\/3/);assert.match(h.app.textContent,/zresetowała się sama po 10 minutach/);
  assert.equal(h.run('window.gra.doladowanie'),0.6);assert.equal(h.context.roleNow,'mechanik');h.run('stopGame()');
});
test('auto-reset: skarbiec i SIEM świeże przy wejściu na stronę i po bezczynności',()=>{
  const h=harness();h.app.contains=()=>true;let idle=null;h.context.setTimeout=fn=>{idle=fn;return 9;};h.context.clearTimeout=()=>{};h.context.setInterval=()=>1;h.context.clearInterval=()=>{};
  h.run('SV.fails=4;SV.query="user:admin";location.hash="#siem";render()');assert.equal(h.run('SV.fails'),0);assert.equal(h.run('SV.query'),'');
  h.run('SV.fails=2;render()');assert.equal(h.run('SV.fails'),2,'odświeżenie w trakcie nie kasuje pracy');
  assert.ok(idle);idle();assert.equal(h.run('SV.fails'),0);assert.match(h.app.textContent,/zresetowało się samo po 10 minutach/);
  h.run('VS.fails=3;VS.done=true;location.hash="#skarbiec";render()');assert.equal(h.run('VS.fails'),0);assert.equal(h.run('VS.done'),false);
});
