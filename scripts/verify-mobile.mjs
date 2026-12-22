const url='https://lostlink-ai.lostlink-hub.workers.dev/styles.css?v=mobile3';
for (let i=0;i<8;i++) {
 try {
  const r=await fetch(url,{cache:'no-store',headers:{'cache-control':'no-cache'}});
  if(r.ok&&(await r.text()).includes('Photos retain the native 3:2 ratio')) {
   console.log('VERIFIED: New mobile and photo layout is live.');
   console.log('Open https://lostlink-ai.lostlink-hub.workers.dev/ on your phone.');
   process.exit(0);
  }
 } catch {}
 await new Promise(r=>setTimeout(r,2000));
}
console.error('Could not confirm new CSS at the live URL yet. Please send a screenshot of this terminal.');
process.exitCode=1;
