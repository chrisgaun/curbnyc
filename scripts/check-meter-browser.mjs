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
  {name:'Bryant Park packed snapshot',center:[-73.9832,40.7536],source:'packed'},
  {name:'Williamsburg JSON snapshot',center:[-73.957,40.7148],source:'json'},
  {name:'Williamsburg city fallback, basemap unavailable',center:[-73.957,40.7148],source:'city',failBasemap:true}
 ]){
  const page=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:'block'});
  const errors=[],offsets=[],snapshots=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.clock.setFixedTime(new Date('2026-11-30T15:43:00Z'));
  await page.addInitScript(([longitude,latitude])=>{
   Object.defineProperty(navigator.geolocation,'getCurrentPosition',{
    value:success=>success({coords:{longitude,latitude}})
   });
   Object.defineProperty(window,'maplibregl',{configurable:true,set(lib){
    const Map=lib.Map;
    lib.Map=class extends Map{
     constructor(...args){super(...args);window.testMap=this;}
    };
    Object.defineProperty(window,'maplibregl',{value:lib,writable:true});
   }});
  },scenario.center);
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin){
    if(url.pathname.startsWith('/data/meters')){
     const packed=url.pathname.endsWith('.gz');
     snapshots.push(packed?'packed':'json');
     if((packed&&scenario.source!=='packed')||scenario.source==='city'){
      return route.fulfill({status:503});
     }
    }
    return route.continue();
   }
   if(url.hostname==='unpkg.com'&&/\/maplibre-gl\.(js|css)$/.test(url.pathname)){
    return route.fulfill({path:new URL('.browser-test'+url.pathname.slice(url.pathname.lastIndexOf('/')),root).pathname});
   }
   if(url.hostname==='data.cityofnewyork.us'){
    const headers={'access-control-allow-origin':'*'};
    if(url.pathname==='/resource/e7yp-wx55.json'){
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
