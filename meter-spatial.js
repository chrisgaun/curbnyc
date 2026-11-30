export function nearby(f,origin,radius){const scale=111320*Math.cos(origin[1]*Math.PI/180),sy=111320;const lines=f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates;for(const line of lines)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],x=(a[0]-origin[0])*scale,y=(a[1]-origin[1])*sy,dx=(b[0]-a[0])*scale,dy=(b[1]-a[1])*sy;const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x+t*dx,y+t*dy)<=radius)return true;}return false;}

// Screen coordinates are used so the check also works after rotating or pitching the map.
export function intersectsViewport(feature,project,width,height){
 const {type,coordinates}=feature.geometry;
 const lines=type==='LineString'?[coordinates]:coordinates;
 for(const line of lines){
  let previous=project(line[0]);
  let previousCode=outsideCode(previous,width,height);
  if(!previousCode)return true;
  for(let i=1;i<line.length;i++){
   const current=project(line[i]);
   const code=outsideCode(current,width,height);
   if(!code||(!(previousCode&code)&&segmentIntersects(previous,current,width,height)))return true;
   previous=current;
   previousCode=code;
  }
 }
 return false;
}

function outsideCode({x,y},width,height){
 return (x<0?1:x>width?2:0)|(y<0?4:y>height?8:0);
}

function segmentIntersects(a,b,width,height){
 let enter=0,exit=1;
 for(const [from,to,edge] of [[a.x,b.x,width],[a.y,b.y,height]]){
  if(from===to){
   if(from<0||from>edge)return false;
   continue;
  }
  const start=-from/(to-from),end=(edge-from)/(to-from);
  enter=Math.max(enter,Math.min(start,end));
  exit=Math.min(exit,Math.max(start,end));
  if(enter>exit)return false;
 }
 return true;
}

const cellSize=0.01;
const cell=value=>Math.floor(value/cellSize);

export function indexMeters(features){
 const grid=new Map(),large=[],bounds=[];
 for(const [id,feature] of features.entries()){
  const {type,coordinates}=feature.geometry;
  const lines=type==='LineString'?[coordinates]:coordinates;
  let west=Infinity,south=Infinity,east=-Infinity,north=-Infinity;
  for(const line of lines)for(const [lng,lat] of line){
   west=Math.min(west,lng);
   east=Math.max(east,lng);
   south=Math.min(south,lat);
   north=Math.max(north,lat);
  }
  bounds.push({west,south,east,north});
  if((cell(east)-cell(west)+1)*(cell(north)-cell(south)+1)>64){
   large.push(id);
   continue;
  }
  for(let x=cell(west);x<=cell(east);x++)for(let y=cell(south);y<=cell(north);y++){
   const key=x+','+y;
   if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(id);
  }
 }
 function candidates(west,south,east,north){
  const left=cell(west),bottom=cell(south),right=cell(east),top=cell(north);
  if(![left,bottom,right,top].every(Number.isFinite)||(right-left+1)*(top-bottom+1)>4096){
   return features.keys();
  }
  const ids=new Set(large);
  for(let x=left;x<=right;x++)for(let y=bottom;y<=top;y++){
   for(const id of grid.get(x+','+y)??[])ids.add(id);
  }
  // Keep inventory order for overlapping lines and equally ranked cards.
  return [...ids].sort((a,b)=>a-b);
 }
 function around(origin,radius){
  const [lng,lat]=origin;
  const dx=radius/(111320*Math.cos(lat*Math.PI/180));
  const dy=radius/111320;
  const selected=[];
  for(const id of candidates(lng-dx,lat-dy,lng+dx,lat+dy)){
   if(nearby(features[id],origin,radius))selected.push(features[id]);
  }
  return selected;
 }
 function inBounds({west,south,east,north}){
  const selected=[];
  for(const id of candidates(west,south,east,north)){
   const f=bounds[id];
   if(f.east>=west&&f.west<=east&&f.north>=south&&f.south<=north)selected.push(features[id]);
  }
  return selected;
 }
 return {around,inBounds};
}
