// Hand-to-hand fighting: the order of blows, kicks, shoves, guarding, reeling, and the poses that go with them. Pure rules.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** push: how hard the other is driven back in m/s; stun: how long they reel. */
export const MOVES={
 jab:{power:1,reach:1.9,cool:.3,time:.28,push:1.1,stun:.32},cross:{power:1,reach:1.95,cool:.32,time:.3,push:1.5,stun:.42},hook:{power:1.6,reach:2,cool:.62,time:.42,push:3.4,stun:.85},
 kick:{power:1.5,reach:2.35,cool:.72,time:.46,push:4.2,stun:.8},shove:{power:0,reach:1.75,cool:.6,time:.4,push:5,stun:1.05},
 swing:{power:0,reach:0,cool:.5,time:.34,push:2.4,stun:.7}
};
const CHAIN=['jab','cross','hook'];
/** Blows that follow quickly on one another grow into a chain of three. */
export class Combo{
 constructor(){this.n=0;this.last=-9;this.move=null;this.at=-9;}
 ready(time){return !this.move||time-this.at>=MOVES[this.move].cool;}
 /** The next blow, or null when the last one is not over. want: 'punch', 'kick', 'shove' or 'swing'. */
 strike(want,time){if(!this.ready(time))return null;if(want==='punch'){this.n=time-this.last<.95?(this.n+1)%3:0;want=CHAIN[this.n];}else this.n=want==='kick'&&this.n===1&&time-this.last<.95?2:-1;this.move=want;this.at=this.last=time;return MOVES[want];}
 /** How far the present blow has come, 0 to 1, or null. */
 progress(time){if(!this.move)return null;const t=(time-this.at)/MOVES[this.move].time;return t<1&&t>=0?t:null;}
}
/** Guarding: a raised guard takes most of a blow from the front, and all of it when raised at the last moment. */
export class Guard{
 constructor(){this.up=false;this.since=-9;}
 hold(on,time){if(on&&!this.up)this.since=time;this.up=Boolean(on);}
 /** Damage left of a blow that comes from `from` while facing `yaw`. */
 take(damage,at,from,time){const a=Math.atan2(from.x-at.x,from.z-at.z),front=Math.cos(a-at.yaw)>.2;if(!this.up||!front)return {damage,blocked:false,perfect:false};return time-this.since<.3?{damage:0,blocked:true,perfect:true}:{damage:Math.round(damage*.2),blocked:true,perfect:false};}
}
/** Somebody knocked off balance: driven back, slowing down. */
export const reel=(yaw,move,time)=>({vx:Math.sin(yaw)*move.push,vz:Math.cos(yaw)*move.push,from:time,until:time+move.stun,yaw});
/** Moves a reeling person; blocked(x,z) says where they cannot go. Returns true while it lasts. */
export function reelStep(p,r,dt,time,blocked=()=>false){if(time>=r.until)return false;const x=p.x+r.vx*dt,z=p.z+r.vz*dt;if(!blocked(x,p.z))p.x=x;if(!blocked(p.x,z))p.z=z;const k=Math.exp(-4.6*dt);r.vx*=k;r.vz*=k;return true;}
const arm=(m,i,x,e,z=0)=>{m.arms[i].rotation.x=x;m.arms[i].rotation.z=z*(i?-1:1);m.elbows[i].rotation.x=e;};
/** Fists up, knees soft. */
export function guardPose(m,time=0,high=false){const b=Math.sin(time*7)*.04;arm(m,0,(high?-1.55:-1.05)+b,high?-2:-1.75,.1);arm(m,1,(high?-1.6:-1.2)-b,high?-2.05:-1.8,.1);m.body.rotation.x=high?.16:.08;m.body.position.y=-.03+b*.3;m.face.rotation.x=high?.2:.05;m.knees[0].rotation.x=Math.max(m.knees[0].rotation.x,.22);m.knees[1].rotation.x=Math.max(m.knees[1].rotation.x,.16);m.legs[0].rotation.x-=.14;m.legs[1].rotation.x+=.02;}
/** A blow at t 0-1: drawn back, thrown, brought home. */
export function blowPose(m,move,t){
 const wind=clamp(t/.22,0,1)*(1-clamp((t-.22)/.2,0,1)),out=clamp((t-.18)/.2,0,1)*(1-clamp((t-.55)/.45,0,1));
 if(move==='jab'||move==='cross'){const i=move==='jab'?1:0,s=i?-1:1;arm(m,1-i,-1.1,-1.85,.1);arm(m,i,-1.1+wind*.5-out*.5,-1.8+out*1.72);m.body.rotation.y=s*(wind*.3-out*(i?.35:.55));m.body.rotation.x=.1+out*.08;}
 else if(move==='hook'){arm(m,1,-1.1,-1.85,.1);arm(m,0,-.9+wind*.8-out*1.05,-1.7+out*.45,out*.35);m.body.rotation.y=wind*.55-out*.85;m.body.rotation.x=.1+wind*.12-out*.14;m.body.position.y=-.07*wind;m.knees[0].rotation.x=.3*wind;m.knees[1].rotation.x=.3*wind;}
 else if(move==='kick'){arm(m,0,-.7,-1.5,.4);arm(m,1,-.5,-1.3,.5);m.legs[1].rotation.x=.4*wind-out*1.62;m.knees[1].rotation.x=wind*1.5+(1-out)*.3*(t<.6?1:0);m.legs[0].rotation.x=.08*out;m.body.rotation.x=.1*wind-out*.32;m.body.rotation.y=-out*.25;}
 else if(move==='shove'){for(const i of [0,1])arm(m,i,-1.1+wind*.25-out*.42,-1.6+out*1.5,.04);m.body.rotation.x=-wind*.12+out*.3;m.legs[0].rotation.x=-out*.4;m.legs[1].rotation.x=out*.3;}
 else if(move==='swing'){arm(m,0,-1.2-wind*1.5+out*.4,-.7*wind-.1);m.body.rotation.y=wind*.4-out*.5;m.body.rotation.x=out*.15;}
}
/** Head back, arms loose, feet catching up. k runs from 1 at the blow to 0. */
export function reelPose(m,k,time=0){const w=Math.sin(time*13)*k;arm(m,0,-.5-.7*k+w*.3,-.5,.5*k+.1);arm(m,1,-.3-.6*k-w*.3,-.6,.6*k+.1);m.body.rotation.x=-.42*k;m.body.rotation.z=w*.1;m.face.rotation.x=-.4*k;m.legs[0].rotation.x=.35*k+w*.35;m.legs[1].rotation.x=-.25*k-w*.35;m.knees[0].rotation.x=.3*k;m.knees[1].rotation.x=.35*k;}
/** Standing between two people with the hands held out. */
export function calmPose(m,time=0){const s=Math.sin(time*4)*.12;arm(m,0,-1.3+s,-.25,.35);arm(m,1,-1.3-s,-.25,.35);m.body.rotation.x=.04;m.face.rotation.y=Math.sin(time*2.4)*.7;}
export const easeOff=m=>{m.body.rotation.set(m.gait?.lean??0,0,0);m.body.position.set(0,0,0);for(const a of m.arms)a.rotation.z=0;};
/** What a peacemaker says. */
export const PEACE=['ভাই থামেন! মারামারি কইরেন না!','আরে ভাই, ছাইড়া দেন! ছাইড়া দেন!','কী শুরু করলেন রাস্তার মধ্যে? থামেন!','মাথা ঠান্ডা করেন ভাই, কথা কন!'];
