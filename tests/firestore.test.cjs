const {test,before,after,beforeEach}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,collection,getDoc,getDocFromServer,getDocs,setDoc,updateDoc,deleteDoc,writeBatch,runTransaction,serverTimestamp,increment,Timestamp}=require('firebase/firestore');
let env;
const token='a'.repeat(32), id='ABCD';
const team=(uid='alice')=>({name:'Elfy',school:0,createdBy:uid,createdAt:Timestamp.now(),unlocked:{},side:{},soc:{open:true},registrationOpen:true,bonus:0,joinCode:'K7MX4P',memberCount:2});
const pub=t=>({name:t.name,school:t.school,unlocked:t.unlocked,bonus:t.bonus,updatedAt:serverTimestamp()});
const db=uid=>uid?env.authenticatedContext(uid).firestore():env.unauthenticatedContext().firestore();
// Dołączenie jak w aplikacji: członkostwo i licznik w jednym batchu.
function join(uid,code='K7MX4P',member=uid,count=1){const d=db(uid),b=writeBatch(d);b.set(doc(d,'teams',id,'members',member),{nick:uid,joinedAt:serverTimestamp(),joinCode:code});if(count)b.update(doc(d,'teams',id),{memberCount:increment(count)});return b.commit();}
function leave(uid,count=-1){const d=db(uid),b=writeBatch(d);b.delete(doc(d,'teams',id,'members',uid));if(count)b.update(doc(d,'teams',id),{memberCount:increment(count)});return b.commit();}
async function phase(value,expired=false){await env.withSecurityRulesDisabled(async c=>setDoc(doc(c.firestore(),'config/main'),{phase:value,mainEndsAt:Timestamp.fromMillis(Date.now()+(expired?-60000:3600000))}));}
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-operacja-biegun',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});});
after(async()=>{await env?.cleanup();});
beforeEach(async()=>{
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c=>{
    const d=c.firestore(),t=team();
    await Promise.all([setDoc(doc(d,'admins/org'),{role:'organizer'}),setDoc(doc(d,'teams',id),t),setDoc(doc(d,'leaderboard',id),pub(t)),
      setDoc(doc(d,'teams',id,'members','alice'),{nick:'A',joinedAt:Timestamp.now()}),
      setDoc(doc(d,'teams',id,'members','bob'),{nick:'B',joinedAt:Timestamp.now()}),
      setDoc(doc(d,'joinCodes/K7MX4P'),{teamId:id,createdAt:Timestamp.now()}),
      ...['s1','s2','s3','s4'].map(s=>setDoc(doc(d,'stationFlags',s),{value:'FLAG_'+s.toUpperCase()+'_TEST',active:true})),
      setDoc(doc(d,'invites',token),{teamId:id,expiresAt:Timestamp.fromMillis(Date.now()+3600000)})]);
  });
  await phase('main');
});
test('izolacja: drużyna i członkowie prywatni, ranking publiczny',async()=>{
  await assertSucceeds(getDoc(doc(db('alice'),'teams',id)));
  for(const who of [null,'eve']){
    await assertFails(getDoc(doc(db(who),'teams',id)));
    await assertFails(getDocs(collection(db(who),'teams',id,'members')));
    await assertSucceeds(getDocs(collection(db(who),'leaderboard')));
  }
  await assertFails(getDocs(collection(db('alice'),'teams')));
});
test('zaproszeń nie da się odczytać ani wylistować; brak PIN-ów w publicznym schemacie',async()=>{
  await assertFails(getDoc(doc(db('eve'),'invites',token)));
  await assertFails(getDocs(collection(db('org'),'invites')));
  await assertFails(setDoc(doc(db('org'),'leaderboard',id),{...pub(team()),pin:'SECRET'}));
  await assertFails(updateDoc(doc(db('org'),'teams',id),{'unlocked.s1':'SECRET'}));
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'teams',id),{'unlocked.s1':'OLD-DEMO'}));
  await assertFails(setDoc(doc(db('org'),'leaderboard',id),pub({...team(),unlocked:{s1:'OLD-DEMO'}})));
});
test('starsze zaproszenie nie omija akceptacji; nowy krótki kod ma osobną ścieżkę',async()=>{
  await phase('main');
  const d=db('eve');
  await assertFails(setDoc(doc(d,'teams',id,'members','eve'),{nick:'E',joinedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(d,'teams',id,'requests','eve'),{nick:'E',token:'b'.repeat(32),at:serverTimestamp()}));
  await assertSucceeds(setDoc(doc(d,'teams',id,'requests','eve'),{nick:'E',token,at:serverTimestamp()}));
  await assertFails(getDoc(doc(d,'teams',id)));
  const org=db('org'),b=writeBatch(org); b.set(doc(org,'teams',id,'members','eve'),{nick:'E',joinedAt:serverTimestamp()}); b.delete(doc(org,'teams',id,'requests','eve')); b.update(doc(org,'teams',id),{memberCount:increment(1)});
  await assertSucceeds(b.commit());
  await assertSucceeds(getDoc(doc(d,'teams',id)));
});
test('tworzenie drużyny atomowo z twórcą, krótkim kodem i publiczną projekcją',async()=>{
  await phase('main'); const d=db('new'),t={...team('new'),createdAt:serverTimestamp(),soc:{},joinCode:'NEWK23',memberCount:1};
  await assertFails(setDoc(doc(d,'teams','NEW2'),t));
  const b=writeBatch(d); b.set(doc(d,'teams','NEW2'),t); b.set(doc(d,'teams','NEW2','members','new'),{nick:'N',joinedAt:serverTimestamp()});
  b.set(doc(d,'leaderboard','NEW2'),pub(t));b.set(doc(d,'joinCodes/NEWK23'),{teamId:'NEW2',createdAt:serverTimestamp()});
  await assertSucceeds(b.commit());
});
test('zamknięta rejestracja i cofnięte członkostwo',async()=>{
  await phase('main');
  await assertSucceeds(updateDoc(doc(db('alice'),'teams',id),{registrationOpen:false}));
  await assertFails(setDoc(doc(db('eve'),'teams',id,'requests','eve'),{nick:'E',token,at:serverTimestamp()}));
  await assertSucceeds(updateDoc(doc(db('alice'),'teams',id),{registrationOpen:true}));
  const org=db('org'),b=writeBatch(org); b.set(doc(org,'teams',id,'revoked','bob'),{at:serverTimestamp()});b.delete(doc(org,'teams',id,'members','bob'));b.update(doc(org,'teams',id),{memberCount:increment(-1)});await assertSucceeds(b.commit());
  await assertFails(getDoc(doc(db('bob'),'teams',id)));
  await assertFails(setDoc(doc(db('bob'),'teams',id,'requests','bob'),{nick:'B',token,at:serverTimestamp()}));
  await assertFails(join('bob'));
});
test('uczestnik nie zmieni punktacji, uprawnień ani konfiguracji',async()=>{
  const d=db('alice');
  for(const fields of [{bonus:100},{'unlocked.s1':true},{school:1},{'soc.open':false, 'soc.mail':true}]) await assertFails(updateDoc(doc(d,'teams',id),fields));
  await assertFails(setDoc(doc(d,'leaderboard',id),pub({...team(),bonus:100})));
  await assertFails(setDoc(doc(d,'admins/alice'),{}));
  await assertFails(setDoc(doc(d,'config/main'),{phase:'main',mainEndsAt:Timestamp.now()}));
});
test('jednokrotny zapis zadania, brak cofania postępu',async()=>{
  const r=doc(db('alice'),'teams',id);
  await assertSucceeds(updateDoc(r,{'side.p1':true}));
  await assertFails(updateDoc(r,{'side.p1':true}));
  await assertFails(updateDoc(r,{side:{}}));
});
test('równoczesne transakcje z dwóch telefonów zachowują oba dowody SOC',async()=>{
  async function done(uid,key){const d=db(uid),r=doc(d,'teams',id);return runTransaction(d,async tx=>{await tx.get(r);tx.update(r,{['soc.'+key]:true});});}
  await Promise.all([done('alice','mail'),done('bob','logs')]);
  const s=await getDoc(doc(db('alice'),'teams',id)); assert.equal(s.data().soc.mail,true);assert.equal(s.data().soc.logs,true);
});
test('reakcja SOC dopiero po 4 zadaniach; uczestnik sam rozpoczyna śledztwo',async()=>{
  const r=doc(db('alice'),'teams',id);
  await assertFails(updateDoc(r,{'soc.resp':true}));
  for(const k of ['mail','idor','logs']) await assertSucceeds(updateDoc(r,{['soc.'+k]:true}));
  await assertFails(updateDoc(r,{'soc.resp':true}));
  await assertSucceeds(updateDoc(r,{'soc.triage':true}));
  await assertSucceeds(updateDoc(r,{'soc.resp':true}));
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'teams',id),{soc:{}}));
  await assertFails(updateDoc(r,{'soc.mail':true}));
  await assertSucceeds(updateDoc(r,{'soc.open':true}));await assertSucceeds(updateDoc(r,{'soc.mail':true}));
});
test('nowa konsola SOC nie odbiera wcześniej potwierdzonej reakcji',async()=>{
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'teams',id),{soc:{open:true,mail:true,idor:true,logs:true,resp:true}}));
  const r=doc(db('alice'),'teams',id);await assertSucceeds(updateDoc(r,{'soc.triage':true}));
  assert.equal((await getDoc(r)).data().soc.resp,true);
});
test('etapy blokują dopisywanie po grze; dawna godzina końca nie ma znaczenia',async()=>{
  for(const p of ['break','ended']) {await phase(p);await assertFails(updateDoc(doc(db('alice'),'teams',id),{'side.p1':true}));}
  await phase('main',true);await assertSucceeds(updateDoc(doc(db('alice'),'teams',id),{'side.p1':true}));
});
async function award(emergency=false,reason=''){
  const d=db('org'),t={...team(),unlocked:{s1:true}},b=writeBatch(d);
  b.update(doc(d,'teams',id),{unlocked:t.unlocked});b.set(doc(d,'leaderboard',id),pub(t));
  b.set(doc(d,'teams',id,'awards','s1'),{by:'org',at:serverTimestamp(),emergency,reason});return b.commit();
}
test('organizator: zaliczenie atomowe, audyt, brak podwójnych punktów',async()=>{
  await assertFails(updateDoc(doc(db('org'),'teams',id),{'unlocked.s1':true}));
  await assertSucceeds(award());await assertFails(award());
  const s=await getDoc(doc(db('alice'),'leaderboard',id));assert.equal(s.data().unlocked.s1,true);
});
test('awaryjne zaliczenie wymaga organizatora i uzasadnienia',async()=>{
  await phase('ended');await assertFails(award());await assertFails(award(true,''));await assertSucceeds(award(true,'Awaria czytnika NFC'));
});
test('bez finału: bonus nie do zmiany nawet przez organizatora, etapu Finał nie da się ustawić',async()=>{
  const d=db('org'),b=()=>{const x=writeBatch(d);x.update(doc(d,'teams',id),{bonus:50});x.set(doc(d,'leaderboard',id),pub({...team(),bonus:50}));return x.commit();};
  for(const p of ['main','break','ended']){await phase(p);await assertFails(b());}
  await assertFails(setDoc(doc(d,'config/main'),{phase:'final',mainEndsAt:Timestamp.now()}));
  await assertSucceeds(setDoc(doc(d,'config/main'),{phase:'ended',mainEndsAt:Timestamp.now()}));
});
test('zaproszenie jest związane z drużyną i czasem serwera',async()=>{
  await phase('main');
  await env.withSecurityRulesDisabled(async c=>{
    const f=c.firestore(); // rules-unit-testing 3.x: jedna instancja na kontekst
    await setDoc(doc(f,'teams','EFGH'),team('other'));
    await setDoc(doc(f,'invites','f'.repeat(32)),{teamId:id,expiresAt:Timestamp.fromMillis(Date.now()-60000)});
  });
  const d=db('eve');
  await assertFails(setDoc(doc(d,'teams','EFGH','requests','eve'),{nick:'E',token,at:serverTimestamp()}));
  await assertFails(setDoc(doc(d,'teams',id,'requests','eve'),{nick:'E',token:'f'.repeat(32),at:serverTimestamp()}));
});
test('uczestnik nie może wystawić awaryjnego zaliczenia ani edytować audytu',async()=>{
  const fields={by:'alice',at:serverTimestamp(),emergency:true,reason:'Fałszywe zaliczenie'};
  await assertFails(setDoc(doc(db('alice'),'teams',id,'awards','s1'),fields));
  await assertSucceeds(award());
  await assertFails(updateDoc(doc(db('org'),'teams',id,'awards','s1'),{reason:'Zmiana historii'}));
});
test('wycofany ID nie może odziedziczyć starych członków po usunięciu',async()=>{
  const d=db('org');await assertFails(deleteDoc(doc(d,'teams',id)));
  const b=writeBatch(d);b.set(doc(d,'retiredTeams',id),{at:serverTimestamp()});b.delete(doc(d,'teams',id));b.delete(doc(d,'leaderboard',id));await assertSucceeds(b.commit());
  await phase('main');
  const n=db('new'),t={...team('new'),createdAt:serverTimestamp(),soc:{},memberCount:1},c=writeBatch(n);
  c.set(doc(n,'teams',id),t);c.set(doc(n,'teams',id,'members','new'),{nick:'N',joinedAt:serverTimestamp()});c.set(doc(n,'leaderboard',id),pub(t));
  await assertFails(c.commit());
});
test('krótki kod: natychmiastowe samodzielne dołączenie bez prowadzącego',async()=>{
  await phase('main');const d=db('eve');
  const lookup=await assertSucceeds(getDoc(doc(d,'joinCodes/K7MX4P')));assert.equal(lookup.data().teamId,id);
  await assertFails(getDoc(doc(d,'teams',id)));
  await assertSucceeds(join('eve'));
  await assertSucceeds(getDoc(doc(d,'teams',id)));
  assert.deepEqual((await getDoc(doc(d,'leaderboard',id))).data().unlocked,{});
});
test('kodów nie da się listować, pobrać bez logowania ani dopisać do publicznego rankingu',async()=>{
  await phase('main');
  for(const who of [null,'eve','org'])await assertFails(getDocs(collection(db(who),'joinCodes')));
  await assertFails(getDoc(doc(db(null),'joinCodes/K7MX4P')));
  await assertFails(setDoc(doc(db('org'),'leaderboard',id),{...pub(team()),joinCode:'K7MX4P'}));
});
test('publiczny ID i nieprawidłowy kod nie nadają członkostwa ani nie pozwalają podłączyć kogoś innego',async()=>{
  await phase('main');const d=db('eve');
  for(const code of [id,'WRNG23'])await assertFails(join('eve',code));
  await assertFails(join('eve','K7MX4P','somebody'));
});
test('zamknięta drużyna, koniec wydarzenia i blokada UID obowiązują także przy krótkim kodzie',async()=>{
  const d=db('eve'),joinEve=()=>join('eve');
  await phase('ended');await assertFails(joinEve());await assertFails(getDoc(doc(d,'joinCodes/K7MX4P')));
  await phase('main');await updateDoc(doc(db('alice'),'teams',id),{registrationOpen:false});
  await assertFails(getDoc(doc(d,'joinCodes/K7MX4P')));await assertFails(joinEve());
  await updateDoc(doc(db('alice'),'teams',id),{registrationOpen:true});
  await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'teams',id,'revoked','eve'),{at:Timestamp.now()}));
  await assertFails(joinEve());
});
test('twórca może zmienić kod; stary kod przestaje działać bez usuwania członkostw',async()=>{
  await phase('main');const d=db('alice'),b=writeBatch(d);
  b.update(doc(d,'teams',id),{joinCode:'NEXT23'});b.set(doc(d,'joinCodes/NEXT23'),{teamId:id,createdAt:serverTimestamp()});await assertSucceeds(b.commit());
  await assertFails(getDoc(doc(db('eve'),'joinCodes/K7MX4P')));
  await assertFails(join('eve'));
  await assertSucceeds(getDoc(doc(db('eve'),'joinCodes/NEXT23')));await assertSucceeds(getDoc(doc(d,'teams',id)));
  await assertFails(updateDoc(doc(db('bob'),'teams',id),{joinCode:'BADD23'}));
});
test('dwa telefony mogą dołączyć równocześnie, nie nadpisując drużyny ani innych członków',async()=>{
  await phase('main');
  await Promise.all(['eve','zoe'].map(uid=>join(uid)));
  const d=db('alice');assert.equal((await getDocs(collection(d,'teams',id,'members'))).size,4);
  const t=(await getDoc(doc(d,'teams',id))).data();assert.deepEqual(t.unlocked,{});assert.deepEqual(t.soc,{open:true});assert.equal(t.memberCount,4);
});
test('pełny stan misji nadal pozwala zapisać ostatnie zadanie',async()=>{
  const full={...team(),unlocked:{s1:true,s2:true,s3:true,s4:true},side:Object.fromEntries(Array.from({length:7},(_,i)=>['p'+(i+1),true])),soc:{open:true,mail:true,idor:true,logs:true,triage:true,resp:true}};
  await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();await setDoc(doc(d,'teams',id),full);await setDoc(doc(d,'leaderboard',id),pub(full));});
  await assertSucceeds(updateDoc(doc(db('alice'),'teams',id),{'side.p10':true}));
});
async function flagBatch(uid,station,flag){
  const d=db(uid),snapshot=await getDoc(doc(d,'teams',id)),t=snapshot.data(),next={...t,unlocked:{...t.unlocked,[station]:true}},b=writeBatch(d);
  b.update(doc(d,'teams',id),{unlocked:next.unlocked});b.set(doc(d,'leaderboard',id),pub(next));
  b.set(doc(d,'teams',id,'awards',station),{by:uid,at:serverTimestamp(),emergency:false,reason:'Flaga stacji',flag});return b.commit();
}
test('uczestnik sam zalicza lab poprawną flagą; publicznie tylko status, bez flagi',async()=>{
  await assertSucceeds(flagBatch('alice','s1','FLAG_S1_TEST'));
  const publicDoc=(await getDoc(doc(db(null),'leaderboard',id))).data();assert.deepEqual(publicDoc.unlocked,{s1:true});assert.ok(!JSON.stringify(publicDoc).includes('FLAG_'));
  assert.equal((await getDoc(doc(db('bob'),'teams',id))).data().unlocked.s1,true);
});
test('błędna flaga i flaga z innej stacji nie dają punktów; brak częściowego zapisu',async()=>{
  await assertFails(flagBatch('alice','s1','WRONG_FLAG'));await assertFails(flagBatch('alice','s2','FLAG_S1_TEST'));
  assert.deepEqual((await getDoc(doc(db(null),'leaderboard',id))).data().unlocked,{});
  assert.deepEqual((await getDoc(doc(db('alice'),'teams',id))).data().unlocked,{});
});
test('brak podwójnego zaliczenia flagą oraz zakaz edycji/usunięcia audytu',async()=>{
  await assertSucceeds(flagBatch('alice','s1','FLAG_S1_TEST'));await assertFails(flagBatch('bob','s1','FLAG_S1_TEST'));
  await assertFails(deleteDoc(doc(db('alice'),'teams',id,'awards','s1')));
});
test('poprawna flaga nie omija etapów; dawna godzina końca jej nie blokuje',async()=>{
  for(const p of ['break','ended']){await phase(p);await assertFails(flagBatch('alice','s1','FLAG_S1_TEST'));}
  await phase('main',true);await assertSucceeds(flagBatch('alice','s1','FLAG_S1_TEST'));
});
test('flagi w bazie nie są odczytywalne ani listowalne przez klientów, także admina',async()=>{
  for(const uid of [null,'alice','eve','org']){await assertFails(getDoc(doc(db(uid),'stationFlags/s1')));await assertFails(getDocs(collection(db(uid),'stationFlags')));}
});
test('dwa telefony wpisujące tę samą flagę równocześnie przyznają tylko jedno zaliczenie',async()=>{
  // Wykonujemy prawdziwą funkcję aplikacji, nie jej testową kopię.
  const html=fs.readFileSync('public/index.html','utf8');
  const source=html.slice(html.indexOf('async function claimStation('),html.indexOf('\nfunction flagCard('));
  async function claim(uid){const context={navigator:{onLine:true},S:{db:db(uid),code:id,user:{uid}},STATIONS:[{id:'s1'}],
    doc,runTransaction,getDocFromServer,serverTimestamp,publicTeam:pub,norm:s=>s.trim().toUpperCase(),denied:e=>e.code==='permission-denied'};
    return new Function(...Object.keys(context),source+'\nreturn claimStation("s1","FLAG_S1_TEST");')(...Object.values(context));}
  await Promise.all([claim('alice'),claim('bob')]);assert.equal((await getDocs(collection(db('alice'),'teams',id,'awards'))).size,1);
  assert.deepEqual((await getDoc(doc(db(null),'leaderboard',id))).data().unlocked,{s1:true});
});
test('wyłączona flaga oraz samo utworzenie audytu bez statusu nie są zaliczeniem',async()=>{
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'stationFlags/s1'),{active:false}));await assertFails(flagBatch('alice','s1','FLAG_S1_TEST'));
  await assertFails(setDoc(doc(db('alice'),'teams',id,'awards','s2'),{by:'alice',at:serverTimestamp(),emergency:false,reason:'Flaga stacji',flag:'FLAG_S2_TEST'}));
});
test('usunięte zadanie p9 nie przyjmuje nowych zaliczeń, historia nie blokuje pozostałych',async()=>{
  const r=doc(db('alice'),'teams',id);await assertFails(updateDoc(r,{'side.p9':true}));
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'teams',id),{'side.p9':true}));await assertSucceeds(updateDoc(r,{'side.p10':true}));
  await assertSucceeds(updateDoc(r,{'side.p11':true}));await assertFails(updateDoc(r,{'side.p11':false}));await assertSucceeds(updateDoc(r,{'side.p12':true}));await assertFails(updateDoc(r,{'side.p13':true}));
});
test('cztery flagi różnych labów dają dokładnie cztery statusy i gotowość do finału',async()=>{
  for(const s of ['s1','s2','s3','s4'])await assertSucceeds(flagBatch('alice',s,'FLAG_'+s.toUpperCase()+'_TEST'));
  const result=(await getDoc(doc(db(null),'leaderboard',id))).data();assert.deepEqual(result.unlocked,{s1:true,s2:true,s3:true,s4:true});assert.equal(Object.keys(result.unlocked).length*100,400);
});
test('znajomość flagi nie pozwala osobie spoza drużyny wpisać zaliczenia',async()=>{
  const d=db('eve'),b=writeBatch(d),next={...team(),unlocked:{s1:true}};
  b.update(doc(d,'teams',id),{unlocked:next.unlocked});b.set(doc(d,'leaderboard',id),pub(next));
  b.set(doc(d,'teams',id,'awards','s1'),{by:'eve',at:serverTimestamp(),emergency:false,reason:'Flaga stacji',flag:'FLAG_S1_TEST'});
  await assertFails(b.commit());
});
test('limit 4 osób: piąta odrzucona, odejście zwalnia miejsce',async()=>{
  await phase('main');
  await assertSucceeds(join('eve'));await assertSucceeds(join('zoe'));
  await assertFails(join('max'));
  await assertFails(join('max','K7MX4P','max',0)); // bez licznika też nie
  await assertSucceeds(leave('zoe'));
  await assertSucceeds(join('max'));
  const d=db('alice');assert.equal((await getDocs(collection(d,'teams',id,'members'))).size,4);assert.equal((await getDoc(doc(d,'teams',id))).data().memberCount,4);
});
test('licznika członków nie da się sfałszować',async()=>{
  await phase('main');
  await assertFails(updateDoc(doc(db('eve'),'teams',id),{memberCount:increment(-1)}));
  await assertFails(updateDoc(doc(db('eve'),'teams',id),{memberCount:increment(1)}));
  await assertFails(updateDoc(doc(db('alice'),'teams',id),{memberCount:increment(-1)}));
  await assertFails(updateDoc(doc(db('alice'),'teams',id),{memberCount:0}));
  await assertFails(leave('bob',0)); // odejście bez zwolnienia miejsca
  await assertFails(join('eve','K7MX4P','eve',2));
  await assertFails(updateDoc(doc(db('org'),'teams',id),{memberCount:5}));
  await phase('main');await assertSucceeds(leave('bob'));
});
test('drużyna sprzed limitu: bez licznika nikt nie dołącza, wyjście działa, organizator ustawia licznik',async()=>{
  await phase('main');
  await env.withSecurityRulesDisabled(c=>{const {memberCount,...old}=team();return setDoc(doc(c.firestore(),'teams',id),old);});
  await assertFails(join('eve'));await assertFails(join('eve','K7MX4P','eve',0));
  await assertSucceeds(leave('bob',0));
  const org=db('org'),b=writeBatch(org);b.update(doc(org,'teams',id),{memberCount:1});b.set(doc(org,'leaderboard',id),pub(team()));await assertSucceeds(b.commit());
  await assertSucceeds(join('eve'));
});
test('bez etapu rejestracji: drużyny i osoby dochodzą w grze i w przerwie, nie po zakończeniu',async()=>{
  const create=(uid,tid,code)=>{const d=db(uid),t={...team(uid),createdAt:serverTimestamp(),soc:{},joinCode:code,memberCount:1},b=writeBatch(d);
    b.set(doc(d,'teams',tid),t);b.set(doc(d,'teams',tid,'members',uid),{nick:'N',joinedAt:serverTimestamp()});
    b.set(doc(d,'leaderboard',tid),pub(t));b.set(doc(d,'joinCodes',code),{teamId:tid,createdAt:serverTimestamp()});return b.commit();};
  await phase('main');await assertSucceeds(create('m1','MAN2','MANK23'));await assertSucceeds(join('eve'));
  await phase('break');await assertSucceeds(create('b1','BRK2','BRKK23'));await assertSucceeds(join('zoe'));
  await phase('main',true);await assertSucceeds(create('x1','LAT2','LATK23')); // po terminie flag nadal można dołączyć
  await phase('ended');await assertFails(create('e1','END2','ENDK23'));
  await assertFails(setDoc(doc(db('org'),'config/main'),{phase:'registration',mainEndsAt:Timestamp.now()}));
  await assertSucceeds(setDoc(doc(db('org'),'config/main'),{phase:'main',mainEndsAt:Timestamp.now()}));
  await assertSucceeds(setDoc(doc(db('org'),'config/main'),{phase:'main',schools:['A','B','C','D']}),'konfiguracja bez godziny końca');
});
test('tabela hakerów: publiczne statusy zadań pobocznych tylko zgodne z drużyną; p10 aktywne, p9 nie',async()=>{
  const d=db('alice'),side=(t,lb)=>{const b=writeBatch(d);b.update(doc(d,'teams',id),t);b.update(doc(d,'leaderboard',id),{...lb,updatedAt:serverTimestamp()});return b.commit();};
  await assertSucceeds(side({'side.p10':true},{side:{p10:true}}));
  assert.deepEqual((await getDoc(doc(db(null),'leaderboard',id))).data().side,{p10:true});
  await assertFails(side({'side.p1':true},{side:{p1:true,p2:true,p3:true}}),'nie można dopisać sobie zadań w rankingu');
  await assertFails(updateDoc(doc(d,'leaderboard',id),{side:{p10:true,p7:true},updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(db('eve'),'leaderboard',id),{side:{p10:true},updatedAt:serverTimestamp()}));
  await assertFails(side({'side.p9':true},{side:{p10:true,p9:true}}));
  await phase('break');await assertFails(side({'side.p2':true},{side:{p10:true,p2:true}}));
  await phase('main');const t=(await getDoc(doc(d,'teams',id))).data(),next={...t,unlocked:{s1:true}},b=writeBatch(d);
  b.set(doc(d,'teams',id,'awards','s1'),{by:'alice',at:serverTimestamp(),emergency:false,reason:'Flaga stacji',flag:'FLAG_S1_TEST'});
  b.update(doc(d,'teams',id),{unlocked:next.unlocked});b.set(doc(d,'leaderboard',id),{...pub(next),side:next.side});
  await assertSucceeds(b.commit());
});
test('cztery szkoły: drużyna może należeć do szkoły nr 4 (indeks 3), ale nie do nieistniejącej piątej',async()=>{
  const mk=(uid,tid,code,school)=>{const d=db(uid),t={...team(uid),createdAt:serverTimestamp(),soc:{},joinCode:code,memberCount:1,school},b=writeBatch(d);
    b.set(doc(d,'teams',tid),t);b.set(doc(d,'teams',tid,'members',uid),{nick:'N',joinedAt:serverTimestamp()});
    b.set(doc(d,'leaderboard',tid),pub(t));b.set(doc(d,'joinCodes',code),{teamId:tid,createdAt:serverTimestamp()});return b.commit();};
  await assertSucceeds(mk('s4','SZK4','SZKK24',3));
  await assertFails(mk('s5','SZK5','SZKK25',4));
});
test('usunięte zadania p4, p5 i p8 nie przyjmują nowych zaliczeń',async()=>{
  const r=doc(db('alice'),'teams',id);
  for(const k of ['p4','p5','p8'])await assertFails(updateDoc(r,{['side.'+k]:true}));
  await assertSucceeds(updateDoc(r,{'side.p1':true}));
});
const pairCode='PAIR22AB';
async function requestPair(uid='pc',code=pairCode){await setDoc(doc(db(uid),'devicePairs',code),{by:uid,createdAt:serverTimestamp(),state:'waiting'});}
async function approvePair(uid='alice',code=pairCode){
  const html=fs.readFileSync('public/index.html','utf8'),source=html.slice(html.indexOf('async function approveDevicePair('),html.indexOf('async function revokeDevice('));
  return new Function('S','doc','runTransaction','Timestamp','serverTimestamp','code',source+'\nreturn approveDevicePair(code);')({db:db(uid),user:{uid},code:id,device:null},doc,runTransaction,Timestamp,serverTimestamp,code);
}
test('komputer dodatkowy: prawdziwe zatwierdzenie nie zajmuje miejsca nawet w pełnej drużynie',async()=>{
  await join('eve');await join('zoe');await assertSucceeds(requestPair());await assertSucceeds(approvePair());
  const d=db('pc'),t=(await getDoc(doc(d,'teams',id))).data();assert.equal(t.memberCount,4);
  assert.equal((await getDocs(collection(d,'teams',id,'members'))).size,4);
  assert.equal((await getDoc(doc(db('alice'),'teams',id,'members','pc'))).exists(),false);
  await assertSucceeds(flagBatch('pc','s1','FLAG_S1_TEST'));
  const b=writeBatch(d);b.update(doc(d,'teams',id),{'side.p1':true});b.update(doc(d,'leaderboard',id),{side:{p1:true},updatedAt:serverTimestamp()});await assertSucceeds(b.commit());
  assert.equal((await getDoc(doc(db(null),'leaderboard',id))).data().side.p1,true);
});
test('parowanie wymaga zgody zwykłego członka: komputer i obcy UID nie zatwierdzają sami',async()=>{
  await requestPair();await assert.rejects(approvePair('pc'),/INVALID_PAIR/);await assertFails(approvePair('stranger'));
  await assertFails(updateDoc(doc(db('pc'),'devicePairs',pairCode),{state:'approved',teamId:id,ownerUid:'pc',approvedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(db('pc'),'devicePairs','FAKE22AB'),{by:'pc',state:'approved',createdAt:serverTimestamp(),ownerUid:'pc',teamId:id}));
  await assertSucceeds(approvePair());await requestPair('pc2','NEXT22AB');await assertFails(approvePair('pc','NEXT22AB'));
  await assertFails(updateDoc(doc(db('pc'),'config/main'),{phase:'ended'}));
  await assertFails(updateDoc(doc(db('pc'),'teams',id),{joinCode:'HACK22'}));
});
test('jednorazowy kod: po zatwierdzeniu nie da się go wykorzystać drugi raz ani skasować bez odłączenia',async()=>{
  await requestPair();await approvePair();await assert.rejects(approvePair(),/INVALID_PAIR/);await assertFails(approvePair('bob'));
  await assertFails(updateDoc(doc(db('alice'),'devicePairs',pairCode),{state:'approved',teamId:id,ownerUid:'alice',approvedAt:serverTimestamp()}));
  await assertFails(deleteDoc(doc(db('pc'),'devicePairs',pairCode)));
  assert.equal((await getDoc(doc(db('pc'),'devicePairs',pairCode))).data().ownerUid,'alice');
});
test('parowanie: pięć minut na zgodę i zakaz nowych sesji po zakończeniu wydarzenia',async()=>{
  await requestPair();await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'devicePairs',pairCode),{createdAt:Timestamp.fromMillis(Date.now()-6*60000)}));
  await assertFails(approvePair());await assertFails(getDoc(doc(db('bob'),'devicePairs',pairCode)));
  await assertSucceeds(getDoc(doc(db('pc'),'devicePairs',pairCode)));
  await requestPair('pc2','NEXT22AB');await phase('ended');await assertFails(approvePair('alice','NEXT22AB'));await assertFails(requestPair('pc3','LAST22AB'));
});
test('parowanie: jeden aktywny komputer na uczestnika; zastąpiony nie usuwa nowego powiązania',async()=>{
  await requestPair();await approvePair();await requestPair('pc2','NEXT22AB');await approvePair('alice','NEXT22AB');
  await assertFails(getDoc(doc(db('pc'),'teams',id)));await assertSucceeds(getDoc(doc(db('pc2'),'teams',id)));
  await assertFails(deleteDoc(doc(db('pc'),'teams',id,'deviceOwners','alice')));
  assert.equal((await getDoc(doc(db('alice'),'teams',id))).data().memberCount,2);
});
test('koniec sesji dodatkowego komputera usuwa tylko dostęp urządzenia, nie uczestnika i wynik',async()=>{
  await requestPair();await approvePair();await flagBatch('pc','s1','FLAG_S1_TEST');
  const d=db('pc'),b=writeBatch(d);b.delete(doc(d,'teams',id,'devices','pc'));b.delete(doc(d,'teams',id,'deviceOwners','alice'));b.delete(doc(d,'devicePairs',pairCode));await assertSucceeds(b.commit());
  await assertFails(getDoc(doc(d,'teams',id)));
  const t=(await getDoc(doc(db('alice'),'teams',id))).data();assert.equal(t.memberCount,2);assert.equal(t.unlocked.s1,true);
  assert.equal((await getDoc(doc(db('alice'),'teams',id,'members','alice'))).exists(),true);
});
test('telefon opiekuna może odłączyć komputer; odejście opiekuna też odbiera dostęp',async()=>{
  await requestPair();await approvePair();const d=db('alice'),b=writeBatch(d);
  b.delete(doc(d,'teams',id,'devices','pc'));b.delete(doc(d,'teams',id,'deviceOwners','alice'));await assertSucceeds(b.commit());await assertFails(getDoc(doc(db('pc'),'teams',id)));
  await requestPair('pc2','NEXT22AB');await approvePair('bob','NEXT22AB');await leave('bob');await assertFails(getDoc(doc(db('pc2'),'teams',id)));
});
test('komputer z wygasłą sesją nie czyta drużyny, nie zapisuje i nie przedłuża sobie dostępu',async()=>{
  await requestPair();await approvePair();await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'teams',id,'devices','pc'),{expiresAt:Timestamp.fromMillis(Date.now()-1000)}));
  await assertFails(getDoc(doc(db('pc'),'teams',id)));await assertFails(updateDoc(doc(db('pc'),'teams',id),{'soc.mail':true}));
  await assertFails(updateDoc(doc(db('pc'),'teams',id,'devices','pc'),{expiresAt:Timestamp.fromMillis(Date.now()+3600000)}));
  await assertSucceeds(deleteDoc(doc(db('pc'),'teams',id,'devices','pc')));
});
test('powiązania i kody nie są publiczne ani listowalne przez obcych; znany kod nie daje dostępu do drużyny',async()=>{
  await requestPair();
  for(const uid of [null,'stranger','org'])await assertFails(getDocs(collection(db(uid),'devicePairs')));
  await assertFails(getDoc(doc(db(null),'devicePairs',pairCode)));await assertFails(getDoc(doc(db('pc'),'teams',id)));
  await assertFails(getDocs(collection(db('pc'),'teams',id,'devices')));await approvePair();
  await assertFails(getDoc(doc(db('stranger'),'devicePairs',pairCode)));await assertFails(getDocs(collection(db('pc'),'teams',id,'deviceOwners')));
  await assertFails(getDoc(doc(db('pc'),'teams','EFGH')));
});
test('cofnięte urządzenie nie wraca przez parowanie; brak częściowego zatwierdzenia',async()=>{
  await requestPair();await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'teams',id,'revoked','pc'),{at:Timestamp.now()}));
  await assertFails(approvePair());assert.equal((await getDoc(doc(db('pc'),'devicePairs',pairCode))).data().state,'waiting');
  assert.equal((await getDoc(doc(db('alice'),'teams',id,'devices','pc'))).exists(),false);
});
test('zgoda na urządzenie musi zapisać kod, dostęp i właściciela atomowo',async()=>{
  await requestPair();const d=db('alice');
  await assertFails(updateDoc(doc(d,'devicePairs',pairCode),{state:'approved',teamId:id,ownerUid:'alice',approvedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(d,'teams',id,'devices','pc'),{ownerUid:'alice',pairCode,createdAt:serverTimestamp(),expiresAt:Timestamp.fromMillis(Date.now()+3600000)}));
  await assertFails(setDoc(doc(d,'teams',id,'deviceOwners','alice'),{deviceUid:'pc',updatedAt:serverTimestamp()}));
});
test('dwóch opiekunów zatwierdzających ten sam kod równocześnie przyznaje tylko jeden dostęp',async()=>{
  await requestPair();const results=await Promise.allSettled([approvePair('alice'),approvePair('bob')]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  const grant=(await getDoc(doc(db('pc'),'teams',id,'devices','pc'))).data();assert.ok(['alice','bob'].includes(grant.ownerUid));
  assert.equal((await getDoc(doc(db('alice'),'teams',id))).data().memberCount,2);
});
test('dawny twórca jako sparowane urządzenie nie zarządza dołączaniem ani kolejnymi komputerami',async()=>{
  await leave('alice');await requestPair('alice');await approvePair('bob');
  await assertSucceeds(getDoc(doc(db('alice'),'teams',id)));
  await assertFails(updateDoc(doc(db('alice'),'teams',id),{registrationOpen:false}));
  await requestPair('pc2','NEXT22AB');await assertFails(approvePair('alice','NEXT22AB'));
});
