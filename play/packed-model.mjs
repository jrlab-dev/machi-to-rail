// Restore the original binary exactly before passing it to the existing model loader.
export async function readPackedModel(url){
 const response=await fetch(url);
 if(!response.ok)throw Error('車両模型を読みこめません。');
 let bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]===0x1f&&bytes[1]===0x8b){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 }
 const headerEnd=4+new DataView(bytes.buffer).getUint32(0,true);
 const ranges=JSON.parse(new TextDecoder().decode(bytes.subarray(4,headerEnd)));
 const data=bytes.subarray(headerEnd),result=data.slice();
 for(const [offset,size,stride] of ranges){
  if(!Number.isSafeInteger(offset)||!Number.isSafeInteger(size)||!Number.isSafeInteger(stride)||
     stride<1||stride>252||offset<0||size<0||size%stride||offset+size>data.length)throw Error('車両模型の形式がちがいます。');
  let src=offset;
  for(let lane=0;lane<stride;lane++){
   let value=0;
   for(let dest=offset+lane;dest<offset+size;dest+=stride){
    value=(value+data[src++])&255;
    result[dest]=value;
   }
  }
 }
 return result.buffer;
}
