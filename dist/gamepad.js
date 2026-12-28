// Reads a standard gamepad. Pure: the caller passes in whatever navigator.getGamepads() returned.
const DEAD=.18,HOLD=.4;
/** Buttons that act once when pressed. */
export const PAD_ACTIONS={2:'action',3:'interact',4:'camera',8:'phone',9:'pause',10:'road',12:'up',13:'down',14:'garage',15:'map'};
export const PAD_HELP='স্টিক: ঘোরাও · RT/LT: চালাও/পেছনে · A: ড্রিফট/লাফ · B বা RB: নাইট্রো/দৌড় · X: হর্ন/ঘুসি · হাঁটার সময় RT: লাথি, LT চেপে: ঠেকাও (সাথে X: ধাক্কা) · Y: ওঠা-নামা · LB: ক্যামেরা · Back: ফোন · Start: বিরতি';
const pressed=b=>Boolean(b&&(b.pressed||b.value>.5)),amount=b=>b?Math.max(b.value||0,b.pressed?1:0):0;
export class Pad{
 constructor(){this.before=new Set();this.connected=false;this.held=null;}
 /** Returns {drive, actions}: drive has the same fields as the keyboard controls plus analogue steer. */
 read(pads,walking=false){
  const pad=[...(pads||[])].find(p=>p&&p.connected!==false&&p.buttons?.length>=10);this.connected=Boolean(pad);
  if(!pad){this.before.clear();this.held=null;return {drive:null,actions:[]};}
  const b=pad.buttons,x=pad.axes[0]||0,y=pad.axes[1]||0,push=Math.abs(x)<DEAD?0:Math.sign(x)*(Math.abs(x)-DEAD)/(1-DEAD),now=new Set(),actions=[];
  b.forEach((button,i)=>{if(pressed(button)){now.add(i);if(!this.before.has(i)){if(PAD_ACTIONS[i])actions.push(PAD_ACTIONS[i]);if(i===7&&walking)actions.push('kick');}}});
  if(now.has(0)&&!this.before.has(0))actions.push('ok');if(now.has(1)&&!this.before.has(1))actions.push('back');this.before=now;
  const drive={up:walking?y<-HOLD:amount(b[7])>.15,down:walking?y>HOLD:amount(b[6])>.15,guard:walking&&amount(b[6])>.3,left:push<-.12,right:push>.12,steer:-push,brake:now.has(0),run:now.has(1)||now.has(5),boost:now.has(1)||now.has(5),horn:now.has(2)};
  this.held=drive;return {drive,actions};
 }
}
/** Keyboard or touch wins over the stick when both are used. */
export function mergeControls(keys,pad){
 if(!pad)return keys;const out={};for(const k of Object.keys(keys))out[k]=keys[k]||Boolean(pad[k]);
 if(!keys.left&&!keys.right&&pad.steer)out.steer=pad.steer;else if(keys.left||keys.right){out.left=keys.left;out.right=keys.right;}return out;
}
