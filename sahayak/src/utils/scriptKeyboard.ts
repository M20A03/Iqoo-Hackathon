/** Character composer, not a predictive IME. Select letters and combining marks separately. */
const blocks:Record<string,number[][]>={Devanagari:[[0x0900,0x097f]],Bengali:[[0x0980,0x09ff]],Gujarati:[[0x0a80,0x0aff]],Gurmukhi:[[0x0a00,0x0a7f]],Odia:[[0x0b00,0x0b7f]],Tamil:[[0x0b80,0x0bff]],Telugu:[[0x0c00,0x0c7f]],Kannada:[[0x0c80,0x0cff]],Malayalam:[[0x0d00,0x0d7f]],Arabic:[[0x0621,0x063a],[0x0641,0x065f],[0x0670,0x06d3],[0x06d5,0x06dc]],'Meitei Mayek':[[0xabc0,0xabff],[0xaae0,0xaaff]],'Ol Chiki':[[0x1c50,0x1c7f]]};
const map:Record<string,string[]>={en:['Latin'],hi:['Devanagari'],mr:['Devanagari'],ne:['Devanagari'],sa:['Devanagari'],brx:['Devanagari'],doi:['Devanagari'],kok:['Devanagari'],mai:['Devanagari'],as:['Bengali'],bn:['Bengali'],gu:['Gujarati'],pa:['Gurmukhi'],or:['Odia'],ta:['Tamil'],te:['Telugu'],kn:['Kannada'],ml:['Malayalam'],ur:['Arabic'],ks:['Arabic','Devanagari'],sd:['Arabic','Devanagari'],mni:['Meitei Mayek','Bengali'],sat:['Ol Chiki']};
export const scriptsFor=(lang:string)=>[...new Set([...(map[lang]||[]),'Latin'])];
export function characterGroups(script:string):string[][]{
 if(script==='Latin')return ['ABCDEF','GHIJKL','MNOPQR','STUVWX','YZ'].map(g=>Array.from(g));
 const chars=(blocks[script]||[]).flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>String.fromCodePoint(a+i))).filter(c=>/^[\p{L}\p{M}]$/u.test(c));
 const result:string[][]=[];for(let i=0;i<chars.length;i+=8)result.push(chars.slice(i,i+8));return result;
}
export const displayChar=(c:string)=>/^\p{M}$/u.test(c)?'◌'+c:c;
export function removeCharacter(text:string){return Array.from(text).slice(0,-1).join('');}
