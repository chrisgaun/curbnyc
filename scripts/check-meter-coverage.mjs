// Compare a complete bounded NYC Open Data response with the in-app snapshot.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nearby} from '../meter-spatial.js';
import {evaluate} from '../meter-schedule-v11.js';

const [snapshotPath,sourcePath,longitude,latitude,radius,arrival]=process.argv.slice(2);
const origin=[Number(longitude),Number(latitude)];
const metres=Number(radius);
if(!snapshotPath||!sourcePath||!origin.every(Number.isFinite)||!Number.isFinite(metres)||metres<=0||
   !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(arrival??'')){
 throw Error('Usage: node scripts/check-meter-coverage.mjs SNAPSHOT LIVE_JSON LNG LAT RADIUS YYYY-MM-DDTHH:mm');
}
const snapshot=JSON.parse(readFileSync(snapshotPath,'utf8'));
const live=JSON.parse(readFileSync(sourcePath,'utf8'));
assert.ok(Array.isArray(live)&&live.length,'Expected a complete, nonempty live API response');
const fields=['pay_by_cel','on_street','from_stree','to_street','side_of_st','vehicle_ty',
 'all_vehi_1','all_vehi_2','all_vehicl','commerci_1','the_geom'];
const select=rows=>rows.filter(row=>nearby({geometry:row.the_geom},origin,metres));
const fingerprint=rows=>rows.map(row=>JSON.stringify(fields.map(key=>row[key]??null))).sort();
const checked=select(snapshot.features),expected=select(live);
assert.deepEqual(fingerprint(checked),fingerprint(expected));
const counts={};
for(const row of checked){
 const {state}=evaluate(row,arrival);
 counts[state]=(counts[state]??0)+1;
}
console.log(JSON.stringify({snapshotRecords:checked.length,liveRecords:expected.length,counts}));
