import test from 'node:test';import assert from 'node:assert/strict';
import {drifted} from '../dist/pbr.js?v=dhaka-22';import {relief,finish,FLOORS,WALLS} from '../dist/finish.js?v=dhaka-22';import {coat,clearCoats} from '../dist/shapes.js?v=dhaka-22';
const calm={night:0,dusk:0,rain:0,mist:0,gold:0,sun:.2};
test('the sky is pictured again only when it has really changed',()=>{assert.equal(drifted(calm,calm),0);assert.ok(drifted({...calm,sun:.25},calm)<1);assert.ok(drifted({...calm,sun:.4},calm)>1);assert.ok(drifted({...calm,night:.1},calm)>1);assert.ok(drifted({...calm,rain:.2},calm)>1);});
test('a flat sheet has no bumps and a dark joint makes slopes that face each other',()=>{
 const w=8,flat=new Uint8Array(w*w*4).fill(200),a=relief(flat,w,w,1,.3);for(let k=0;k<w*w;k++){assert.ok(Math.abs(a.n[k*4]-127)<=1);assert.ok(a.n[k*4+2]>=254);}
 const cut=flat.slice();for(let y=0;y<w;y++)for(let c=0;c<3;c++)cut[(y*w+4)*4+c]=60;const b=relief(cut,w,w,1,.3),at=x=>b.n[(3*w+x)*4];assert.ok(at(3)>150&&at(5)<105);assert.ok(b.r[(3*w+4)*4+1]>b.r[(3*w+1)*4+1],'the joint is rougher');});
test('every floor and wall has colour, bumps and roughness',()=>{for(const [kind,set]of [['floor',FLOORS],['wall',WALLS]])for(const type of Object.keys(set)){const m=finish(kind,type,'#c0a070','#806040',32);assert.ok(m.map&&m.normalMap&&m.roughnessMap,type);assert.equal(m.roughness,1);}});
test('clear coats can be taken off and put back',()=>{const m=coat('#aa1122');clearCoats(false);assert.equal(m.clearcoat,0);clearCoats(true);assert.equal(m.clearcoat,1);});
