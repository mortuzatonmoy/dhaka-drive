// Looking around with the mouse. Pure rules: no DOM or Three.js.
import {inBox} from './boxes.js?v=dhaka-10';
import {clamp} from './city-layout.js?v=dhaka-10';
const TURN=.0026,TILT=.0021,REST=1.6,LOW=-.05,HIGH=1.4;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Look{
 constructor(){this.used=false;this.yaw=0;this.pitch=0;this.heading=0;this.pending=0;this.idle=99;}
 /** Mouse travel in pixels: right looks right, up looks up. */
 move(dx,dy){dx=clamp(dx,-140,140);dy=clamp(dy,-140,140);if(!dx&&!dy)return;const a=-dx*TURN;this.used=true;this.yaw=wrap(this.yaw+a);this.heading=wrap(this.heading+a);this.pending+=a;this.pitch=clamp(this.pitch+dy*TILT,-.8,1.15);this.idle=0;}
 /** Start again from straight behind, facing the given way. */
 reset(heading=0){this.yaw=0;this.pitch=0;this.heading=heading;this.pending=0;this.idle=99;}
 /** In a moving vehicle the view swings back behind it once the mouse has rested. */
 settle(dt,speed){this.idle+=dt;if(this.idle<REST||Math.abs(speed)<3)return;const k=Math.exp(-dt*2.4),was=this.yaw;this.yaw=Math.abs(was)<.002?0:was*k;this.pending+=this.yaw-was;this.pitch=Math.abs(this.pitch)<.002?0:this.pitch*k;}
 /** Turn already shown on screen since the last frame. */
 take(){const a=this.pending;this.pending=0;return a;}
 get turned(){return Math.abs(this.yaw)>.15||Math.abs(this.pitch)>.12;}
 /** On foot the keys follow the view: forward walks where the camera looks. */
 steer(controls,yaw,dt){
  if(!this.used)return {controls,yaw};const x=(controls.left?1:0)-(controls.right?1:0),z=(controls.up?1:0)-(controls.down?1:0);if(!x&&!z)return {controls:{...controls,left:false,right:false,up:false,down:false},yaw};
  const want=this.heading+Math.atan2(x,z),gap=wrap(want-yaw),next=yaw+gap*(1-Math.exp(-dt*14));return {controls:{...controls,left:false,right:false,down:false,up:true},yaw:next};
 }
}
/** Swing a point around a centre by an angle, on the ground plane. */
export function swing(p,c,a){const x=p.x-c.x,z=p.z-c.z,s=Math.sin(a),k=Math.cos(a);p.x=c.x+x*k+z*s;p.z=c.z+z*k-x*s;return p;}
/** Raise or lower a camera around what it looks at. Returns how much higher the target should be to look upwards. */
export function tiltCamera(cam,pivot,pitch){const x=cam.x-pivot.x,y=cam.y-pivot.y,z=cam.z-pivot.z,flat=Math.hypot(x,z)||.001,r=Math.hypot(flat,y),want=Math.atan2(y,flat)+pitch,a=clamp(want,LOW,HIGH),k=Math.cos(a)*r/flat;cam.x=pivot.x+x*k;cam.z=pivot.z+z*k;cam.y=pivot.y+Math.sin(a)*r;return want<LOW?(LOW-want)*r:0;}
/** How far out a camera can go before a wall gets in the way, from .22 to 1. */
export function clearView(cam,pivot,walls){for(let f=.22;f<1;f+=.06){const x=pivot.x+(cam.x-pivot.x)*f,z=pivot.z+(cam.z-pivot.z)*f;for(const o of walls)if(inBox(o,x,z,.45))return Math.max(.22,f-.08);}return 1;}
