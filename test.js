'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(script.slice(0,script.indexOf('const $=')),ctx);
const test=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));
assert.deepEqual(test('requiredPixels(210,297,3,300)'),[2552,3579]);
assert.equal(test('inspectArtwork(2552,3579,210,297,3,300,2).pass'),true);
assert.equal(test('inspectArtwork(100,100,210,297,3,300,2).pass'),false);
assert.deepEqual(test('inspectArtwork(100,100,25.4,25.4,0,300,0).flags'),['Low effective PPI']);
assert.equal(test('inspectArtwork(300,600,25.4,50.8,0,300,0).pass'),true);
assert.equal(test('inspectArtwork(600,600,25.4,50.8,0,300,0).pass'),false);
assert.equal(test('csvCell("=1+1")'),JSON.stringify("'=1+1"));
assert.equal(test('csvCell("a,b")'),'"a,b"');
assert.equal(test('csvCell("a\\"b")'),'"a""b"');
assert.throws(()=>test('inspectArtwork(0,1,1,1,0,300,2)'));
assert.deepEqual(test('inspectArtwork(3000,1500,100,50,0,300,0).nativeSize'),[254,127]);
assert.deepEqual(test('inspectArtwork(4000,6000,2000,3000,0,50,0).nativeSize'),[2032,3048]);
assert.deepEqual(test('inspectArtwork(300,600,25.4,50.8,0,300,0).flags'),[]);
// Scale changes only physical working dimensions; source pixels and final bleed do not scale.
assert.deepEqual(test('scaleDimensions(200,300,10)'),[2000,3000]);
assert.deepEqual(test('scaleDimensions(210,297,1)'),[210,297]);
assert.throws(()=>test('scaleDimensions(200,300,0)'));
assert.throws(()=>test('scaleDimensions(1000000,300,20)')); // final size bound
const scaleResult=test('(()=>{const [w,h]=scaleDimensions(200,300,10);return inspectArtwork(4000,6000,w,h,0,50,0)})()');
assert.equal(scaleResult.ppiX,50.8);assert.equal(scaleResult.ppiY,50.8);assert.equal(scaleResult.pass,true);
assert.equal(test('(()=>{const [w,h]=scaleDimensions(200,300,10);return inspectArtwork(4000,6000,w,h,0,100,0).pass})()'),false);
assert.deepEqual(test('(()=>{const [w,h]=scaleDimensions(10,15,10);return requiredPixels(w,h,3,300)})()'),[1252,1843]);
// Exercise the production UI handlers on a minimal DOM and synthetic decoded dimensions.
async function testUI(){
 const elements=new Map(),defaults={w:'210',h:'297',scale:'1',b:'3',ppi:'300',tolerance:'2',preset:'210,297'};
 const make=()=>({value:'',textContent:'',children:[],listeners:{},replaceChildren(){this.children=[];},append(...nodes){this.children.push(...nodes);},addEventListener(type,fn){this.listeners[type]=fn;},click(){}});
 const get=id=>{if(!elements.has(id)){const e=make();e.value=defaults[id]??'';elements.set(id,e);}return elements.get(id);};
 let exported;
 const ui=vm.createContext({document:{getElementById:get,createElement:make},Blob,URL:{createObjectURL(blob){exported=blob;return 'blob:fixture';},revokeObjectURL(){}},setTimeout(){},createImageBitmap:async()=>({width:4000,height:6000,close(){}})});
 vm.runInContext(script,ui);
 assert.match(get('required').textContent,/Final trim: 210 × 297 mm at 1:1/);
 get('w').value='200';get('h').value='300';get('scale').value='10';get('b').value='0';get('ppi').value='50';
 get('scale').listeners.input();assert.equal(get('preset').value,'custom');
 assert.match(get('required').textContent,/Final trim: 2,000 × 3,000 mm at 1:10/);
 get('files').files=[{name:'synthetic.png',size:100}];get('files').listeners.change();
 // Await actual asynchronous work by yielding until the bitmap promise settles.
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(get('passed').textContent,1);assert.equal(get('results').children[0].children[2].textContent,'50.8 × 50.8');
 get('csv').onclick();const csv=await exported.text();
 assert.match(csv,/"Working trim width mm","Working trim height mm","Scale enlargement factor"/);
 assert.match(csv,/"2000","3000","0","50","2","200","300","10"/);
 get('ppi').value='100';get('ppi').listeners.input();assert.equal(get('passed').textContent,0);
 get('preset').value='210,297';get('preset').onchange();assert.equal(get('scale').value,'1');assert.match(get('required').textContent,/Final trim: 210 × 297 mm at 1:1/);
 get('scale').value='999';get('scale').listeners.input();assert.equal(get('csv').disabled,true);
}
testUI().then(()=>console.log('Preflight calculation, scale, CSV and UI-handler tests passed.')).catch(e=>{console.error(e);process.exitCode=1;});
