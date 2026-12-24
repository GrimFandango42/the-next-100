import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import {cpSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {data} from '../src/data';
import {HttpsUrl} from '../src/schema';
import Figure from '../src/components/Figure';
import {scoreEvent,type Scorable,type Vintage} from '../scripts/scoring';
const figure=(id:string)=>renderToStaticMarkup(<Figure ev={data.events.find(e=>e.id===id)!} year={2030} branch="pluralism" active/>);
test('hiring figure communicates the measured gap rather than destroyed jobs',()=>{
 const html=figure('entry-level-hiring-contracts');assert.match(html,/19%/);assert.match(html,/Relative employment shortfall/);assert.doesNotMatch(html,/50 of 100|roles.*gone/);
});
test('probability figures follow current data, not historical overrides',()=>{
 for(const id of ['ai-runs-rd-programs','mass-casualty-event']) {
  const e=data.events.find(e=>e.id===id)!;assert.ok(figure(id).includes(`${Math.round(e.probability!*100)} of 100 futures`));
 }
});
test('all six exhibits expose meaningful controls and avoid invented numeric thresholds',()=>{
 for(const id of ['quantum-chemistry-advantage','in-vivo-editing-common-disease','fusion-net-grid','ai-drugs-phase-iii','data-centres-tenth-us-power'])assert.match(figure(id),/aria-pressed/);
 assert.match(figure('population-peak'),/type="range"/);
 assert.match(figure('data-centres-tenth-us-power'),/15.3%/);
 assert.doesNotMatch(figure('quantum-chemistry-advantage'),/1000|1,000/);
});
const e:Scorable={id:'deadline',title:'A deadline',year:2030,yearEnd:2032,timing:'window',status:'late',resolvedOn:'2034-01-01',resolution:{version:'v2',mode:'testable',test:'new question'},adjudication:{definitionVersion:'v2',outcome:0,rationale:'Missed the event deadline',sources:['https://example.org/report']}};
const vintages:Vintage[]=[{date:'2026-01-01',events:{deadline:{probability:.9,title:e.title,year:2030,yearEnd:2031,timing:'window',resolution:{version:'v1',mode:'testable',test:'old question'}}}},{date:'2027-01-01',events:{deadline:{...e,probability:.8}}}];
test('two scores: founding against the earliest same-claim vintage, strict against the exact definition',()=>{
 const r=scoreEvent(e,vintages);
 assert.equal(r.founding,.8**2,'the 2026 vintage has a different window (2031), so founding is the 2027 vintage');
 assert.equal(r.strict,.8**2);
 const same=scoreEvent({...e,yearEnd:2031,resolution:{version:'v1',mode:'testable',test:'old question'},adjudication:{...e.adjudication!,definitionVersion:'v1'}},vintages);
 assert.equal(same.founding,.9**2);assert.equal(same.strict,.9**2);
});
test('status alone yields a founding score with a caveat, never a strict score',()=>{
 for(const status of ['happened','early','late'])assert.equal(scoreEvent({...e,status,adjudication:undefined},vintages).founding,(.8-1)**2);
 const r=scoreEvent({...e,status:'missed',adjudication:undefined},vintages);assert.equal(r.founding,.8**2);assert.equal(r.strict,null);assert.match(r.caveat??'',/no adjudication/);
});
test('a reworded test keeps the founding score with a caveat and loses the strict score',()=>{
 const r=scoreEvent({...e,resolution:{...e.resolution!,test:'easier question'}},vintages);
 assert.equal(r.founding,.8**2);assert.equal(r.strict,null);assert.match(r.caveat??'',/reworded/);
});
test('changed windows, wrong versions, retrospective odds and scenarios are not scored',()=>{
 assert.equal(scoreEvent({...e,yearEnd:2033},vintages).founding,null);
 assert.equal(scoreEvent({...e,adjudication:{...e.adjudication!,definitionVersion:'v1'}},vintages).strict,null);
 assert.equal(scoreEvent({...e,resolvedOn:'2026-06-01'},vintages).founding,null);
 assert.equal(scoreEvent({...e,resolution:{...e.resolution!,mode:'scenario'}},vintages).founding,null);
});
test('every forecast states a versioned test or explicit scenario limitation, and real signals',()=>{
 for(const e of data.events){assert.ok(e.resolution?.version,e.id);assert.ok(e.signals.length,e.id);assert.ok(!e.signals.some(s=>/published resolution definition/.test(s)),e.id)}
});

test('annual grid balance counts downtime and continuous auxiliary consumption',async()=>{
 const {annualBalance}=await import('../src/components/ExhibitLabs');
 assert.equal(annualBalance(100,50,40).net,87600);
 assert.equal(annualBalance(100,40,40).net,0);
 assert.ok(annualBalance(100,25,40).net<0);
 assert.equal(annualBalance(100,0,40).generated,0);
});

test('population extract covers every year and region and preserves UN variant crossings',async()=>{
 const pop=(await import('../data/exhibits/population.json')).default;
 for(const [variant,expected] of [['low',2057],['medium',2058],['high',2059]] as const){
  const rows=pop.variants[variant];assert.equal(rows.length,231);
  let crossing:number|undefined;
  for(let year=2024;year<=2100;year++){
   const r=rows.filter(p=>p.year===year);assert.equal(new Set(r.map(p=>p.region)).size,3);
   assert.ok(r.every(p=>p.working>0&&p.working<=4000&&p.children>0&&p.older>0));
   if(!crossing&&r.find(p=>p.region==='Africa')!.working>r.filter(p=>p.region!=='Africa').reduce((s,p)=>s+p.working,0))crossing=year;
  }
  assert.equal(crossing,expected);
 }
});
test('Arctic chart preserves monthly observations and does not invent future extent',async()=>{
 const ice=(await import('../data/exhibits/arctic.json')).default;
 assert.match(ice.measure,/monthly mean.*extent/);assert.equal(ice.points.length,48);
 assert.deepEqual(ice.points[0],[1979,7.05]);assert.deepEqual(ice.points.at(-1),[2026,4.81]);
 assert.equal(ice.points.find(p=>p[0]===2012)![1],3.57);
 assert.ok(ice.points.every(([year,value],i)=>year===1979+i&&value>0));
});
test('external Taiwan projection is attributed and incompatible denominators stay separate',()=>{
 const e=data.events.find(e=>e.id==='taiwan-leading-edge-share-falls')??data.events.find(e=>e.id.includes('taiwan'))!;
 const bars=e.hero?.bars??[];assert.ok(bars.length);
 assert.equal(bars[2].kind,'reference');assert.notEqual(bars[0].comparisonGroup,bars[2].comparisonGroup);
});
test('the data check refuses unsafe links in every place a link can sit',()=>{
 for(const bad of ['javascript:alert(1)','JavaScript:alert(1)',' javascript:alert(1)','java\nscript:alert(1)','javascript://example.org/%0aalert(1)','data:text/html,x','vbscript:x','http://example.org','//example.org','/x','https:example.org','https://a.org/ b',' https://example.org',''])
  assert.equal(HttpsUrl.safeParse(bad).success,false,JSON.stringify(bad));
 assert.equal(HttpsUrl.safeParse('https://example.org/a?b=1#c').success,true);
 // The real validator, on a copy of the repo's data with one bad link planted in each place.
 const repo=resolve(import.meta.dirname,'..'),dir=mkdtempSync(join(tmpdir(),'next100-links-')),bad='javascript:alert(1)';
 try {
  for(const d of ['data','src','scripts'])cpSync(join(repo,d),join(dir,d),{recursive:true});
  cpSync(join(repo,'package.json'),join(dir,'package.json'));symlinkSync(join(repo,'node_modules'),join(dir,'node_modules'),'junction');
  const run=()=>spawnSync(process.execPath,['--import','tsx','scripts/validate.ts'],{cwd:dir,encoding:'utf8'});
  const edit=(f:string,change:(d:any)=>void)=>{const p=join(dir,'data',f),d=JSON.parse(readFileSync(p,'utf8'));change(d);writeFileSync(p,JSON.stringify(d));};
  const clean=run();assert.equal(clean.status,0,clean.stderr);
  // The two files the dataset schema does not cover, first on their own: they must fail a dataset that is otherwise valid.
  edit('exhibits/arctic.json',d=>{d.source=bad;});
  edit('sources.json',d=>{d.domains.ai[0].url=bad;(Object.values(d.metrics) as any[][]).find(l=>l.length)![0].url=bad;});
  const outside=run();assert.equal(outside.status,1);
  for(const where of ['exhibits/arctic.json source','sources.json domains.ai','sources.json metrics.'])assert.ok(outside.stderr.includes(where),`${where} not refused:\n${outside.stderr}`);
  edit('events.json',d=>{d[0].history=[{date:'2026-12-01',change:'x',reason:'x',sources:[bad]}];d[0].adjudication={definitionVersion:'v1',outcome:1,rationale:'x',sources:[bad]};});
  edit('metrics.json',d=>{d[0].observed=[{date:'2026',value:1,source:bad}];d[0].reference=[{label:'x',source:bad,points:[[2026,1]]}];});
  edit('indicators.json',d=>{d[0].sources=[bad];});
  edit('changelog.json',d=>{d[0].sources=[bad];});
  edit('citations.json',d=>{d[bad]={title:null,publisher:null,date:null};});
  const all=run();assert.equal(all.status,1);
  for(const where of ['events.0.history.0.sources.0','events.0.adjudication.sources.0','metrics.0.observed.0.source','metrics.0.reference.0.source','indicators.0.sources.0','changelog.0.sources.0',`citations.${bad}`])assert.ok(all.stderr.includes(`${where}: links must start with https://`),`${where} not refused:\n${all.stderr}`);
 } finally {rmSync(dir,{recursive:true,force:true});}
});
