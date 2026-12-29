// How a vehicle moves on its springs: it dips when braking, squats when pulling away and leans in a bend.
// A bus wallows, a sports car stays flat, a motorcycle leans into the turn. Pure rules.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** dive: tilt per m/s² of braking; lean: tilt per m/s² of cornering; quick: how fast the springs answer; calm: how soon they settle (1 = no rocking). */
export const FEEL={
 gt:{dive:.0034,lean:.0034,quick:13,calm:.62},storm:{dive:.0032,lean:.003,quick:14,calm:.66},car:{dive:.0058,lean:.0075,quick:9,calm:.42},police:{dive:.0052,lean:.0065,quick:10,calm:.48},rab:{dive:.0052,lean:.0068,quick:9.5,calm:.46},
 cng:{dive:.0095,lean:.0135,quick:9,calm:.38},leguna:{dive:.0075,lean:.0115,quick:7,calm:.32},ambulance:{dive:.007,lean:.0115,quick:6.5,calm:.32},bus:{dive:.0082,lean:.018,quick:4.4,calm:.26},
 quad:{dive:.009,lean:.009,quick:10,calm:.45},
 rickshaw:{dive:.012,lean:.012,quick:9,calm:.4},moto:{dive:.0085,lean:-.036,quick:9,calm:.75},superbike:{dive:.006,lean:-.047,quick:10,calm:.8},bike:{dive:.008,lean:-.045,quick:9,calm:.8}
};
export const newBody=()=>({pitch:0,dp:0,roll:0,dr:0,speed:0,yaw:0,pull:0,side:0});
/** One step. v has {kind,speed,yaw}. Positive pitch is nose down, positive roll lifts the left side. */
export function settle(b,v,dt){
 const f=FEEL[v.kind];if(!f||dt<=0){b.speed=v.speed;b.yaw=v.yaw;return b;}
 const turn=Math.atan2(Math.sin(v.yaw-b.yaw),Math.cos(v.yaw-b.yaw)),jump=Math.abs(v.speed-b.speed)>9||Math.abs(turn)>.6,mix=1-Math.exp(-14*dt),a=jump?0:clamp((v.speed-b.speed)/dt,-26,16),s=jump?0:clamp(v.speed*turn/dt,-14,14);b.speed=v.speed;b.yaw=v.yaw;b.pull+=(a-b.pull)*mix;b.side+=(s-b.side)*mix;
 const goalP=clamp(-b.pull*f.dive,-.1,.13),goalR=f.lean<0?clamp(b.side*f.lean,-.52,.52):clamp(b.side*f.lean,-.13,.13);
 for(let n=0,h=dt/3;n<3;n++){b.dp+=((goalP-b.pitch)*f.quick*f.quick-2*f.calm*f.quick*b.dp)*h;b.pitch+=b.dp*h;b.dr+=((goalR-b.roll)*f.quick*f.quick-2*f.calm*f.quick*b.dr)*h;b.roll+=b.dr*h;}
 return b;
}
/** A kick from outside, such as a kerb or a crash. */
export function jolt(b,force){b.dp+=clamp(force,-10,10)*.05;b.dr+=clamp(force,-10,10)*.03;}
/** Weight and tyres in the rain. `ready` 0-1 is how much of its strength the engine has gathered. */
export const wetSpec=(spec,wet)=>wet>.02?{...spec,wet:clamp(wet,0,1),brake:spec.brake*(1-.36*wet),accel:spec.accel*(1-.16*wet)}:spec;
export const gather=(ready,pressed,spec,dt)=>!spec.lag?1:clamp(ready+(pressed?dt*spec.lag:-dt*2.5),.25,1);
