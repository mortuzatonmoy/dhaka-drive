// Boxes that may stand at any angle. o.yaw turns a box; without it the sides follow the axes. Pure rules.
const cos=o=>o.yaw?Math.cos(o.yaw):1,sin=o=>o.yaw?Math.sin(o.yaw):0;
/** A point in the box's own axes, measured from its middle. */
export function within(o,x,z){const dx=x-o.x,dz=z-o.z;if(!o.yaw)return {x:dx,z:dz};const c=cos(o),s=sin(o);return {x:dx*c-dz*s,z:dx*s+dz*c};}
/** Is the point inside the box, grown by m on every side? */
export function inBox(o,x,z,m=0){const dx=x-o.x,dz=z-o.z;if(!o.yaw)return Math.abs(dx)<=o.hx+m&&Math.abs(dz)<=o.hz+m;const c=cos(o),s=sin(o);return Math.abs(dx*c-dz*s)<=o.hx+m&&Math.abs(dx*s+dz*c)<=o.hz+m;}
/** The nearest point of the box to a point. */
export function closest(o,x,z){const p=within(o,x,z),a=Math.max(-o.hx,Math.min(o.hx,p.x)),b=Math.max(-o.hz,Math.min(o.hz,p.z));if(!o.yaw)return {x:o.x+a,z:o.z+b};const c=cos(o),s=sin(o);return {x:o.x+a*c+b*s,z:o.z-a*s+b*c};}
