// The seasons of Bengal and what each brings: mist, rain, falling leaves or petals, kadam in flower, shawls. Pure rules.
/** mist: how thick a morning gets; dry: how yellow the grass is; rain: chance of a shower when the weather turns. */
export const SEASONS={
 winter:{name:'শীত',mist:1,dry:.62,rain:.06,petals:0,leaves:1,kadam:0,shawl:true,air:'#d9dde0'},
 spring:{name:'বসন্ত',mist:.4,dry:.3,rain:.16,petals:1,leaves:.4,kadam:0,shawl:false,air:'#e9dcc6'},
 summer:{name:'গ্রীষ্ম',mist:.12,dry:.45,rain:.36,petals:.7,leaves:.2,kadam:0,shawl:false,air:'#eadfc2'},
 monsoon:{name:'বর্ষা',mist:.3,dry:0,rain:.74,petals:0,leaves:.1,kadam:1,shawl:false,air:'#b9c9cb'},
 autumn:{name:'শরৎ-হেমন্ত',mist:.6,dry:.14,rain:.2,petals:0,leaves:.5,kadam:0,shawl:false,air:'#dfe3dc'}
};
export const SEASON_CHOICES={auto:'তারিখ দেখে',...Object.fromEntries(Object.entries(SEASONS).map(([k,s])=>[k,s.name]))};
/** The season of a date, by the months as they are felt in Dhaka. */
export function seasonOn(date=new Date()){const d=(date.getMonth()+1)*100+date.getDate();return d>=1201||d<214?'winter':d<414?'spring':d<615?'summer':d<1001?'monsoon':'autumn';}
export const seasonFor=(setting,date)=>SEASONS[setting]?setting:seasonOn(date);
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
/** Mist through the day, 0 to 1: it gathers before dawn, is thickest at six and lifts by nine. */
export function mistAt(clock,season){const h=clock/60,s=SEASONS[season]||SEASONS.autumn;return s.mist*(smooth(3.6,5.8,h)*(1-smooth(6.8,9.4+s.mist*.6,h))+(season==='winter'?.34*(smooth(17.6,20.5,h)+(h<3.6?1:1-smooth(3.6,4.6,h))*(h<5?1:0)):0));}
/** The warm hour before sunset and, more softly, after sunrise. */
export const goldAt=clock=>{const h=clock/60;return Math.max(smooth(15.2,17,h)*(1-smooth(17.9,18.7,h)),.7*smooth(5.6,6.4,h)*(1-smooth(7.2,8.8,h)));};
