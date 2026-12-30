// Day, night and rain.
import * as THREE from '../../../dist/vendor/three.module.js';
import {daylight,duskGlow} from './rules.js?v=openworld-1';
const C=c=>new THREE.Color(c),DAY=C('#c3d5cd'),NIGHT=C('#16243a'),DUSK=C('#d99a6c'),RAIN=C('#7f9092'),SUN=C('#ffdab1'),MOON=C('#8fa9dc'),LOW=C('#ff9c5a');
export class Sky{
 constructor(scene,sun,ambient,compact){
  Object.assign(this,{scene,sun,ambient});this.wet=0;this.rain=0;this.raining=false;this.next=100;this.flash=0;this.color=C('#c3d5cd');
  this.count=compact?380:800;const p=new Float32Array(this.count*6);this.drops=[];
  for(let i=0;i<this.count;i++)this.drops.push({x:Math.random()*44-22,y:Math.random()*17,z:Math.random()*44-22,v:19+Math.random()*8});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));
  this.lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#d2e4ea',transparent:true,opacity:0,depthWrite:false}));this.lines.frustumCulled=false;this.lines.visible=false;scene.add(this.lines);
  this.head=new THREE.SpotLight('#fff0c8',0,46,.52,.55,1.1);scene.add(this.head,this.head.target);
 }
 setRain(on,time=90){this.raining=on;this.next=time;}
 /** Returns true on the frame lightning strikes. */
 update(dt,clock,focus,lamps){
  let thunder=false;this.next-=dt;if(this.next<=0){this.raining=!this.raining&&Math.random()<.5;this.next=70+Math.random()*80;}
  this.rain+=Math.max(-dt*.25,Math.min(dt*.25,(this.raining?1:0)-this.rain));this.wet=Math.max(0,Math.min(1,this.wet+dt*(this.raining?.03:-.012)));
  if(this.rain>.8&&Math.random()<dt/22){this.flash=1;thunder=true;}this.flash=Math.max(0,this.flash-dt*2);
  const day=daylight(clock),dusk=duskGlow(clock);this.night=1-day;
  this.color.copy(NIGHT).lerp(DAY,day).lerp(DUSK,dusk*.55*(1-this.rain*.7)).lerp(RAIN,this.rain*.6*(.25+day*.75));if(this.flash>0)this.color.lerp(DAY,this.flash*.25);
  this.scene.background.copy(this.color);this.scene.fog.color.copy(this.color);this.scene.fog.far=148-this.rain*28;this.scene.fog.near=65-this.rain*30;
  this.sun.intensity=(.5+day*2.7)*(1-this.rain*.55);this.sun.color.copy(MOON).lerp(SUN,day).lerp(LOW,dusk*.6);this.ambient.intensity=.72+day*1.38+this.flash*.5;
  this.head.intensity=lamps?this.night*150:0;this.head.position.set(focus.x+Math.sin(focus.yaw)*2,1.5,focus.z+Math.cos(focus.yaw)*2);this.head.target.position.set(focus.x+Math.sin(focus.yaw)*18,.1,focus.z+Math.cos(focus.yaw)*18);
  this.lines.visible=this.rain>.02;if(this.lines.visible){this.lines.material.opacity=this.rain*.42;this.lines.position.set(focus.x,0,focus.z);const a=this.lines.geometry.attributes.position.array;this.drops.forEach((d,i)=>{d.y-=d.v*dt;if(d.y<0){d.y+=17;d.x=Math.random()*44-22;d.z=Math.random()*44-22;}a.set([d.x,d.y,d.z,d.x+.07,d.y+.62,d.z],i*6);});this.lines.geometry.attributes.position.needsUpdate=true;}
  return thunder;
 }
}
