module.exports=async(o)=>{ const [b,p]=await require('./lib.cjs')(o); await p.fill('#prenom','Alex'); await p.click('text=Aller derrière le bar'); await p.waitForFunction(()=>__cafe.moi.libre); await p.evaluate(()=>{__cafe.J.raccourcis.KeyK()}); await p.waitForFunction(()=>__cafe.mode==='avant');
 await p.faire('pancarte'); await p.waitForFunction(()=>__cafe.q.ouvert); await p.evaluate(()=>{const q=__cafe.q;q.agenda=[];q.prochain=1e6; for(const x of __cafe.P.gens.values()) x.vitesse=4;}); await p.vue(-1.3,1.9,0,-0.1);
 p.client=async id=>{ await p.evaluate(id=>{__cafe.Q.faireEntrer(id); __cafe.P.gens.get(id).vitesse=5},id); await p.waitForFunction(id=>{const c=__cafe.q.file[0];return c?.id===id&&c.arrive},id); };
 p.reponds=async t=>{ await p.waitForSelector('#saisie:not([hidden])'); await p.fill('#reponse',t); await p.press('#reponse','Enter'); };
 return [b,p]; };
