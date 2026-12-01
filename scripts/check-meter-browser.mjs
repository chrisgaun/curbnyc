import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium} from 'playwright';

const root=new URL('../',import.meta.url);
const fixture=JSON.parse(await readFile(new URL('data/meters.json',root)));
const mime={html:'text/html',js:'text/javascript',json:'application/json',gz:'application/gzip'};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 const file=new URL('.'+(path==='/'?'/index.html':path),root);
 try{
  const body=await readFile(file);
  res.writeHead(200,{'Content-Type':mime[file.pathname.split('.').at(-1)]??'application/octet-stream'});
  res.end(body);
 }catch{
  res.writeHead(404).end();
 }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_EXECUTABLE,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 });
 for(const scenario of [
  {name:'Bryant Park packed snapshot and keyboard navigation',center:[-73.9832,40.7536],source:'packed',keyboard:true},
  {name:'Williamsburg JSON snapshot',center:[-73.957,40.7148],source:'json'},
  {name:'Williamsburg city fallback, basemap unavailable',center:[-73.957,40.7148],source:'city',failBasemap:true},
  {name:'Bryant Park without WebGL 2',center:[-73.9832,40.7536],source:'packed',noWebGL:true},
  {name:'Outside NYC meter coverage',center:[-74.275,40.7357],source:'packed',emptyState:'Outside NYC meter coverage'},
  {name:'Inside NYC with no nearby meters',center:[-74.116,40.5892],source:'packed',emptyState:'No meter records within 500 m'},
  {name:'Meter load failure followed by GPS denial',center:[-73.9832,40.7536],source:'unavailable',emptyState:'Meter load failed'}
 ]){
  const page=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:'block'});
  const errors=[],offsets=[],snapshots=[];
  page.on('pageerror',error=>errors.push(error.message));
  const start=new Date('2026-11-30T15:43:00Z');
  if(scenario.keyboard)await page.clock.install({time:start});
  else await page.clock.setFixedTime(start);
  await page.addInitScript(({center:[longitude,latitude],noWebGL,emptyState})=>{
   Object.defineProperty(navigator.geolocation,'getCurrentPosition',{
    value:(success,error)=>{
     if(emptyState==='Meter load failed')window.denyLocation=()=>error({code:1});
     else success({coords:{longitude,latitude}});
    }
   });
   if(noWebGL){
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...options){
     return type==='webgl2'?null:getContext.call(this,type,...options);
    };
   }
  },scenario);
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin){
    if(url.pathname.startsWith('/data/meters')){
     const packed=url.pathname.endsWith('.gz');
     snapshots.push(packed?'packed':'json');
     if((packed&&scenario.source!=='packed')||['city','unavailable'].includes(scenario.source)){
      return route.fulfill({status:503});
     }
    }
    return route.continue();
   }
   if(url.hostname==='unpkg.com'){
    const asset=url.pathname.split('/').at(-1);
    const headers={'access-control-allow-origin':'*'};
    if(asset==='maplibre-gl.mjs'&&!url.search){
     url.searchParams.set('test','implementation');
     return route.fulfill({contentType:'text/javascript',headers,body:
      `export * from '${url.href}';
       import {Map as Renderer} from '${url.href}';
       export class Map extends Renderer{
        constructor(...args){super(...args);window.testMap=this;}
       }`
     });
    }
    if(['maplibre-gl.mjs','maplibre-gl-worker.mjs','maplibre-gl.css'].includes(asset)){
     return route.fulfill({
      path:new URL('.browser-test/'+asset,root).pathname,headers,
      contentType:asset.endsWith('.css')?'text/css':'text/javascript'
     });
    }
   }
   if(url.hostname==='data.cityofnewyork.us'){
    const headers={'access-control-allow-origin':'*'};
    if(url.pathname==='/resource/e7yp-wx55.json'){
     if(scenario.source==='unavailable')return route.fulfill({status:503,headers});
     const offset=Number(url.searchParams.get('$offset'));
     offsets.push(offset);
     return route.fulfill({json:fixture.features.slice(offset,offset+5000),headers});
    }
    if(scenario.failBasemap)return route.fulfill({status:503,headers});
    return route.fulfill({json:{type:'FeatureCollection',features:[]},headers});
   }
   return route.abort();
  });
  try{
   await page.goto(origin);
   if(scenario.emptyState){
    const status=page.locator('#status');
    await page.waitForFunction(expected=>document.querySelector('#status').textContent.includes(expected),scenario.emptyState);
    if(scenario.emptyState==='Meter load failed'){
     await page.evaluate(()=>window.denyLocation());
     assert.match(await status.textContent(),/Meter load failed/);
    }
    await page.getByRole('button',{name:'Nearby meters',exact:true}).click();
    if(scenario.emptyState==='Meter load failed'){
     await page.getByText('Meter data is unavailable.',{exact:false}).waitFor();
    }else{
     await page.getByRole('button',{name:'Browse Bryant Park',exact:true}).click();
     await page.locator('#results article').first().waitFor();
     assert.match(await status.textContent(),/Bryant Park.*paid/);
    }
    assert.deepEqual(errors,[]);
    console.log('Passed '+scenario.name);
    continue;
   }
   if(scenario.noWebGL){
    await page.getByText('This device could not start WebGL 2.',{exact:false}).first().waitFor();
    await page.getByRole('button',{name:'Nearby meters',exact:true}).click();
    const result=page.locator('#results article').first();
    await result.getByText('Full meter schedule').click();
    assert.match(await result.locator('.meter-schedule').innerText(),/Between .* and /);
    assert.equal(await result.getByRole('button',{name:/Show on map/}).isDisabled(),true);
    assert.deepEqual(errors,[]);
    console.log('Passed '+scenario.name);
    continue;
   }
   await page.waitForFunction(()=>{
    const map=window.testMap,canvas=map?.getCanvas();
    if(!map?.getLayer('meters'))return false;
    const [hit]=map.queryRenderedFeatures([[35,90],[canvas.clientWidth-45,canvas.clientHeight-85]],{layers:['meters']});
    if(!hit)return false;
    const line=hit.geometry.type==='LineString'?hit.geometry.coordinates:hit.geometry.coordinates[0];
    const pixels=line.map(coordinate=>map.project(coordinate));
    for(let i=1;i<pixels.length;i++){
     const x=(pixels[i-1].x+pixels[i].x)/2,y=(pixels[i-1].y+pixels[i].y)/2;
     if(x<35||x>canvas.clientWidth-45||y<90||y>canvas.clientHeight-85)continue;
     if(map.queryRenderedFeatures([x,y],{layers:['meters']}).length){
      window.testHit={x,y};
      return true;
     }
    }
    return false;
   });
   await page.waitForFunction(fail=>document.querySelector('#map-status').textContent.includes(
    fail?'Some background geometry unavailable':'NYC street geometry'
   ),!!scenario.failBasemap);
   await page.locator('canvas.maplibregl-canvas').click({position:await page.evaluate(()=>window.testHit)});
   const popup=page.locator('.maplibregl-popup-content');
   await popup.getByText('Full meter schedule').click();
   assert.match(await popup.locator('.meter-schedule').innerText(),/Between .* and /);
   if(scenario.keyboard){
    await page.getByRole('button',{name:'Nearby meters',exact:true}).press('Enter');
    const list=page.locator('#results');
    const id=await list.locator('article').first().getAttribute('data-curb-id');
    const card=list.locator(`article[data-curb-id="${id}"]`);
    const summary=card.locator('.meter-schedule > summary');
    const mapButton=card.getByRole('button',{name:/Show on map/});
    await summary.press('Enter');
    assert.equal(await summary.evaluate(el=>el.parentNode.open),true);
    await page.clock.fastForward(60_000);
    assert.equal(await page.locator('#arrival').inputValue(),'2026-11-30T10:44');
    assert.equal(await summary.evaluate(el=>el===document.activeElement&&el.parentNode.open),true);
    await mapButton.press('Enter');
    const selected=popup.getByRole('region');
    assert.equal(await selected.evaluate(el=>el===document.activeElement),true);
    assert.match(await selected.getAttribute('aria-label'),/ · /);
    await selected.press('Escape');
    assert.equal(await popup.count(),0);
    assert.equal(await mapButton.evaluate(el=>el===document.activeElement),true);
   }
   assert.deepEqual(snapshots,scenario.source==='packed'?['packed']:['packed','json']);
   const expectedOffsets=scenario.source==='city'
    ?Array.from({length:Math.floor(fixture.features.length/5000)+1},(_,index)=>index*5000):[];
   assert.deepEqual(offsets,expectedOffsets);
   assert.deepEqual(errors,[]);
   console.log('Passed '+scenario.name);
  }finally{
   await page.close();
  }
 }
}finally{
 await browser?.close();
 server.close();
}
