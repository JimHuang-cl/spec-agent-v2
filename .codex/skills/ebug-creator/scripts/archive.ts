import {inflateRawSync,deflateRawSync} from 'node:zlib';
/** Conventional deterministic UTF-8 ZIP. Readback validates all names, CRCs and lengths before return. */
export function createZip(entries:[string,Buffer][]):Buffer{
 if(!entries.length||entries.length>=65535)throw Error('Invalid ZIP member count');
 const locals:Buffer[]=[],directory:Buffer[]=[];let offset=0;
 for(const [name,data] of entries){
  const filename=Buffer.from(name,'utf8'),packed=deflateRawSync(data),crc=crc32(data);
  if(filename.length>65535||data.length>268435456)throw Error('ZIP member too large');
  const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt16LE(8,8);local.writeUInt32LE(crc,14);local.writeUInt32LE(packed.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(filename.length,26);
  const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,6);central.writeUInt16LE(0x800,8);central.writeUInt16LE(8,10);central.writeUInt32LE(crc,16);central.writeUInt32LE(packed.length,20);central.writeUInt32LE(data.length,24);central.writeUInt16LE(filename.length,28);central.writeUInt32LE(offset,42);
  locals.push(local,filename,packed);directory.push(central,filename);offset+=local.length+filename.length+packed.length;
 }
 const end=Buffer.alloc(22),central=Buffer.concat(directory);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);
 const zip=Buffer.concat([...locals,central,end]),decoded=zipMembers(zip);if(decoded.size!==entries.length||entries.some(([n,b])=>!decoded.get(n)?.equals(b)))throw Error('ZIP write/readback differs');return zip;
}
/** Read bounded conventional ZIP members without writing or executing their contents. ZIP64/encryption are rejected. */
export function zipMembers(zip:Buffer):Map<string,Buffer>{
  let end=-1;for(let n=zip.length-22;n>=Math.max(0,zip.length-65557);n--)if(zip.readUInt32LE(n)===0x06054b50&&n+22+zip.readUInt16LE(n+20)===zip.length){end=n;break;}
  if(end<0)throw Error('Invalid ZIP end record');
  const count=zip.readUInt16LE(end+10),offset=zip.readUInt32LE(end+16),size=zip.readUInt32LE(end+12);
  if(zip.readUInt32LE(end+4)!==0||zip.readUInt16LE(end+8)!==count||count===65535||offset+size!==end)throw Error('Unsupported multi-volume/ZIP64 directory');
  let cursor=offset,total=0;const files=new Map<string,Buffer>(),names=new Set<string>();
  for(let index=0;index<count;index++){
    if(cursor+46>end||zip.readUInt32LE(cursor)!==0x02014b50)throw Error('Invalid ZIP directory');
    const flags=zip.readUInt16LE(cursor+8),method=zip.readUInt16LE(cursor+10),crc=zip.readUInt32LE(cursor+16),packed=zip.readUInt32LE(cursor+20),length=zip.readUInt32LE(cursor+24),nameLength=zip.readUInt16LE(cursor+28),extra=zip.readUInt16LE(cursor+30),comment=zip.readUInt16LE(cursor+32),local=zip.readUInt32LE(cursor+42);
    const disk=zip.readUInt16LE(cursor+34),name=zip.subarray(cursor+46,cursor+46+nameLength).toString('utf8');cursor+=46+nameLength+extra+comment;
    if(cursor>end||flags&0x41||disk!==0||![0,8].includes(method)||length>268435456||(total+=length)>536870912)throw Error('Unsupported/encrypted/oversized ZIP');
    if(!name||name.includes('\\')||name.startsWith('/')||name.includes(':')||name.split('/').some(s=>s==='..'||s==='.'))throw Error('Unsafe ZIP member');
    if(names.has(name.toLowerCase()))throw Error('Duplicate ZIP member');names.add(name.toLowerCase());
    if(local+30>offset||zip.readUInt32LE(local)!==0x04034b50)throw Error('Invalid ZIP local header');
    const start=local+30+zip.readUInt16LE(local+26)+zip.readUInt16LE(local+28);
    if(start+packed>offset||zip.readUInt16LE(local+6)!==flags||zip.readUInt16LE(local+8)!==method||zip.subarray(local+30,local+30+zip.readUInt16LE(local+26)).toString('utf8')!==name)throw Error('ZIP local entry mismatch');
    const data=method===8?inflateRawSync(zip.subarray(start,start+packed),{maxOutputLength:Math.max(1,length)}):zip.subarray(start,start+packed);
    if(data.length!==length||crc32(data)!==crc)throw Error('ZIP member integrity mismatch');
    if(!name.endsWith('/'))files.set(name,data);
  }
  if(cursor!==end)throw Error('ZIP directory length mismatch');return files;
}
function crc32(data:Buffer):number{let crc=0xffffffff;for(const byte of data){crc^=byte;for(let n=0;n<8;n++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return(crc^0xffffffff)>>>0;}
