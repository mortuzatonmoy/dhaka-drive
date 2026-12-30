// What kind of machine this is, and how to get a 3D picture out of a weak or tired one.
/** A phone, even one that has been asked for the desktop site: fingers, a narrow window, or a touch screen of a phone's size. */
export const isPhone=({coarse=false,width=1200,touch=0,screen=1200}={})=>coarse||width<760||touch>0&&screen<600;
/** Ways to ask for a 3D canvas, the best one first. */
export const ASKS=[{antialias:true,powerPreference:'high-performance'},{antialias:false,powerPreference:'default'},{antialias:false,powerPreference:'low-power'}];
/** The first renderer that can be made. `light` tells that only a weaker one could. */
export function firstRenderer(make,asks=ASKS){let last;for(let n=0;n<asks.length;n++)try{return {renderer:make(asks[n]),light:n>0};}catch(e){last=e;}throw last;}
/** The name of the graphics card, if the browser tells. */
export const cardName=gl=>{try{const x=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'');}catch{return '';}};
/** 'none': the processor has to draw everything itself; 'small': the modest graphics inside many processors; 'fine': anything else. */
export const cardKind=name=>/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)?'none':/intel.*\bu?hd graphics|intel.*\bgma\b|intel\(r\) graphics media/i.test(name)?'small':'fine';
/** A name short enough to show: ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 ...) becomes Intel(R) UHD Graphics 620. */
export const cardLabel=name=>(name.match(/^ANGLE \([^,]*,\s*(.+?)(?:\s*\(0x[0-9a-f]+\))?(?:\s+(?:Direct3D|vs_|OpenGL).*|,.*|\))$/i)?.[1]||name).slice(0,48);
/** What to tell somebody whose browser gives no 3D. */
export const NO_3D={
 old:'এই ব্রাউজারে WebGL 2 নেই, তাই 3D চালু করা গেল না। Chrome বা ব্রাউজারটা আপডেট করে আবার খোলো।',
 blocked:'ব্রাউজার এখন 3D চালু করতে দিচ্ছে না। আগে একবার 3D বন্ধ হয়ে গিয়ে থাকলে এমন হয়। ব্রাউজারের নিজের রিলোড বোতাম চাপো। কাজ না হলে ব্রাউজার পুরো বন্ধ করে আবার খোলো, অন্য ট্যাবগুলোও বন্ধ রাখো।'};
/** Why there is no 3D: `ask` tries a kind of context on a fresh canvas. */
export const whyNo3D=ask=>{try{return !ask('webgl2')&&ask('webgl')?'old':'blocked';}catch{return 'blocked';}};
