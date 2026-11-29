// Smoke test wyłącznie odczytowy (bez zapisów). Etap rejestracji nie istnieje.
// node narzedzia/sprawdz-produkcje.cjs
const fs=require('node:fs'),crypto=require('node:crypto');
const {PROJECT}=require('./firebase-admin-api.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function main(){
  const origin=`https://${PROJECT}.web.app`;
  const initResponse=await fetch(origin+'/__/firebase/init.json');if(!initResponse.ok)throw new Error('INIT_UNAVAILABLE');
  const init=await initResponse.json();if(init.projectId!==PROJECT||!init.apiKey)throw new Error('WRONG_HOSTING_PROJECT');
  for(const name of ['index.html','core.js','station-flags.js','sw.js']){
    const response=await fetch(origin+'/'+name,{headers:{'Cache-Control':'no-cache'}});
    if(!response.ok||hash(Buffer.from(await response.arrayBuffer()))!==hash(fs.readFileSync('public/'+name)))throw new Error('HOSTING_CONTENT_MISMATCH');
  }
  const base=`projects/${PROJECT}/databases/(default)/documents`;
  const get=async resource=>fetch(`https://firestore.googleapis.com/v1/${resource}?key=${encodeURIComponent(init.apiKey)}`);
  const ranking=await get(base+'/leaderboard');if(ranking.status!==200)throw new Error('PUBLIC_RANKING_UNAVAILABLE');
  const data=await ranking.json(),documents=data.documents||[];
  for(const d of documents){
    const keys=Object.keys(d.fields||{}).filter(k=>k!=='side').sort();if(keys.join('|')!==['name','school','unlocked','bonus','updatedAt'].sort().join('|'))throw new Error('PUBLIC_SCHEMA_FAILED');
    for(const value of Object.values(d.fields.side?.mapValue?.fields||{}))if(value.booleanValue!==true)throw new Error('PUBLIC_SIDE_FAILED');
    for(const value of Object.values(d.fields.unlocked.mapValue.fields||{}))if(value.booleanValue!==true||Object.keys(value).length!==1)throw new Error('PUBLIC_SECRET_OR_STATUS_FAILED');
  }
  const id=documents[0]?.name.split('/').pop()||'ABCD';
  for(const resource of [base+'/teams',base+'/teams/'+id,base+'/teams/'+id+'/members',base+'/teams/'+id+'/devices',base+'/teams/'+id+'/devices/test',base+'/teams/'+id+'/deviceOwners',base+'/teams/'+id+'/deviceOwners/test',base+'/devicePairs',base+'/devicePairs/AAAAAA22',base+'/stationFlags',base+'/stationFlags/s1',base+'/joinCodes',base+'/joinCodes/AAAAAA',base+'/invites',base+'/invites/'+'0'.repeat(32),base+'/config/ranking']){
    if((await get(resource)).status!==403)throw new Error('PRIVATE_ACCESS_NOT_DENIED');
  }
  const configResponse=await get(base+'/config/main');if(configResponse.status!==200)throw new Error('PUBLIC_CONFIG_UNAVAILABLE');
  const config=await configResponse.json(),phase=config.fields.phase.stringValue;
  console.log(JSON.stringify({project:PROJECT,url:origin,hostingMatchesLocal:true,publicRankingDocuments:documents.length,privateAccessDenied:true,phase},null,2));
}
main().catch(error=>{console.error('Weryfikacja produkcji: '+(/^[A-Z_0-9]+$/.test(error.message)?error.message:'REQUEST_FAILED'));process.exitCode=1;});
