/** Shared bounded OCR lifecycle for both reading and medicine references. */
export async function recognizeImage(file:File,signal:AbortSignal,onProgress:(percent:number)=>void):Promise<string>{
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 if(!file.size||file.size>12*1024*1024)throw new Error('Choose a supported image under 12 MB.');
 const url=URL.createObjectURL(file);
 let worker:Awaited<ReturnType<typeof import('tesseract.js')['createWorker']>>|undefined;
 let timer:ReturnType<typeof setTimeout>|undefined;
 let rejectCancel:((reason:unknown)=>void)|undefined;
 const abort=()=>{rejectCancel?.(new DOMException('Cancelled','AbortError'));};
 signal.addEventListener('abort',abort,{once:true});
 try{
  const image=new Image();image.src=url;
  await image.decode();
  if(signal.aborted)throw new DOMException('Cancelled','AbortError');
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40000000)throw new Error('Image dimensions exceed the safe limit.');
  const ratio=Math.min(1,2000/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image processing unavailable.');
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const {createWorker}=await import('tesseract.js');
  if(signal.aborted)throw new DOMException('Cancelled','AbortError');
  worker=await createWorker('eng',1,{logger:m=>{if(!signal.aborted&&m.status==='recognizing text')onProgress(Math.round(m.progress*100));}});
  if(signal.aborted)throw new DOMException('Cancelled','AbortError');
  const cancellation=new Promise<never>((_,reject)=>{rejectCancel=reject;timer=setTimeout(()=>reject(new Error('OCR timed out.')),60000);});
  const result=await Promise.race([worker.recognize(canvas),cancellation]);
  return result.data.text.trim().slice(0,12000);
 }finally{
  signal.removeEventListener('abort',abort);if(timer)clearTimeout(timer);
  URL.revokeObjectURL(url);if(worker)await worker.terminate().catch(()=>{});
 }
}
