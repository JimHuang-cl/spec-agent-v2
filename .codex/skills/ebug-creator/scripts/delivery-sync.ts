/** Compare supplied canonical surfaces without silently normalizing approved bytes. */
import {createHash} from 'node:crypto';
const hash=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
export function deliverySyncGaps(input:{description:Buffer;reviewDescription:Buffer;mdDescription:Buffer;md:Buffer;html:string;expectedImageHashes:string[]}){
 const gaps:string[]=[];
 if(!input.description.equals(input.reviewDescription)||!input.description.equals(input.mdDescription))gaps.push('Description/review/MD bytes differ (including line endings)');
 const md=[...input.html.matchAll(/data:text\/(?:markdown|plain)[^,"']*;base64,([A-Za-z0-9+/=]+)/g)];
 if(md.length!==1||!Buffer.from(md[0]?.[1]??'','base64').equals(input.md))gaps.push('Embedded MD bytes differ or payload ambiguous');
 const images=[...input.html.matchAll(/data:image\/[^;,]+;base64,([A-Za-z0-9+/=]+)/g)].map(m=>hash(Buffer.from(m[1],'base64')));
 if(images.length!==input.expectedImageHashes.length||images.some((h,n)=>h!==input.expectedImageHashes[n]))gaps.push('Embedded image bytes/order differ');
 return gaps;
}
