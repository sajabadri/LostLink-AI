/* Small supervised bilingual category model + vector retrieval. No external API. */
window.LostLinkML=(()=>{
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0670\u0300-\u036f]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
 const examples={
  'Headphones':['wireless listening device','music ear buds','sound over my ears','lost noise cancelling audio','جهاز استماع للموسيقى','سماعة داخل الاذن','علبة سماعات بلوتوث'],
  'Water bottle':['drink water container','reusable metal flask','bottle for drinking water','a container with a lid for my drink','علبة لشرب الماء','اناء ماء قابل للاستخدام','حافظة للمشروبات'],
  'Keys':['metal objects to open doors','door lock opener','ring of house keys','ميدالية لفتح الباب','اداة لفتح القفل'],
  'Wallet':['leather holder for cash and cards','money holder purse','small folding card holder','حافظة فلوس وبطاقات','جلد لحفظ النقود'],
  'Bag':['carry my books on my back','school backpack','shoulder carrying bag','شيء احمل فيه كتبي','حقيبة احمل اغراضي فيها'],
  'Phone':['device for making calls','handheld smartphone screen','mobile for texting and calls','جهاز اتصل منه','جهاز للمكالمات والرسائل','شاشة للتواصل'],
  'Calculator':['device for arithmetic and equations','scientific calculations for maths exam','handheld math device for numbers','جهاز للحساب والمعادلات','آلة لحل مسائل الرياضيات','جهاز لحساب الارقام'],
  'Laptop':['portable computer with keyboard','folding screen and keyboard computer','جهاز كمبيوتر مع لوحة مفاتيح','حاسوب للدراسة'],
  'Tablet':['touch screen slate','portable touchscreen for reading','شاشة لمس كبيرة للقراءة','لوح الكتروني'],
  'Charger / power bank':['device to charge a battery','phone charging adapter','portable battery supply','جهاز لشحن البطارية','وصلة لشحن الهاتف'],
  'Glasses':['lenses to help me see','spectacles with frames','عدسات للرؤية','اطار عدسات للعين'],
  'Watch':['wear on wrist to tell time','wrist timepiece','جهاز على المعصم للوقت','شيء لمعرفة الوقت'],
  'Jewelry':['ornament worn on finger','metal necklace or bracelet','زينة للرقبة او اليد','حلية للزينة'],
  'Books / stationery':['writing notes on paper','school notebook and pencils','دفتر للكتابة','ادوات للدراسة والكتابة'],
  'Student ID / cards':['campus identification plastic card','university identity','بطاقة تثبت اني طالب','بطاقة تعريف الطالب'],
  'Documents':['printed university certificate','official papers','اوراق مطبوعة رسمية','شهادة ورقية'],
  'Cash':['bank notes and coins','loose currency','عملة ورقية','اوراق نقدية وقطع معدنية'],
  'Clothing':['something I wear over shirt','warm outer layer','شيء ارتديه في البرد','ملابس للبس'],
  'Umbrella':['protection from the rain','foldable rain cover','شيء يحميني من المطر','غطاء من المطر'],
  'USB / storage':['small drive for saving files','portable digital file storage','ذاكرة لحفظ الملفات','اداة تخزين ملفات'],
  'Printed photo':['printed picture of a person','paper photograph','صورة على ورق','صورة تذكارية مطبوعة']
 };
 function features(s){let t=norm(s),out=[];for(let w of t.split(' ').filter(w=>w.length>1)){out.push('w:'+w,'w:'+w);let p='^'+w+'$';for(let i=0;i+3<=p.length;i++)out.push('g:'+p.slice(i,i+3))}return out}
 let model=null;
 function train(lex,categories){let vocab=new Set(),classes={};for(let [k] of categories){if(k==='Other')continue;let rows=[...(examples[k]||[]),...(lex[k]||[k])],counts=new Map(),total=0;for(let row of rows)for(let f of features(row)){vocab.add(f);counts.set(f,(counts.get(f)||0)+1);total++}classes[k]={counts,total}}
  model={vocab,classes};return model}
 function predict(q,lex,categories){if(!model)train(lex,categories);let all=features(q),known=all.filter(f=>model.vocab.has(f));if(known.length<4||known.length/Math.max(all.length,1)<.35)return null;
  let rankings=Object.entries(model.classes).map(([k,c])=>{let s=0;for(let f of known)s+=Math.log(((c.counts.get(f)||0)+.35)/(c.total+.35*model.vocab.size));return {category:k,score:s/Math.sqrt(known.length),coverage:known.filter(f=>c.counts.has(f)).length/known.length}}).sort((a,b)=>b.score-a.score);
  let a=rankings[0],b=rankings[1];if(!a||a.coverage<.30||a.score-b.score<.40)return null;return {category:a.category,margin:a.score-b.score,coverage:a.coverage};
 }
 function tfidf(query,docs){let tokenize=s=>norm(s).split(' ').filter(w=>w.length>1),sets=docs.map(d=>tokenize(d)),q=tokenize(query),df=new Map;for(let ws of sets)for(let w of new Set(ws))df.set(w,(df.get(w)||0)+1);let vector=ws=>{let v=new Map;for(let w of ws)v.set(w,(v.get(w)||0)+1);for(let [w,n] of v)v.set(w,(1+Math.log(n))*(1+Math.log((docs.length+1)/((df.get(w)||0)+1))));return v};let qv=vector(q),ql=Math.sqrt([...qv.values()].reduce((a,b)=>a+b*b,0));return sets.map(ws=>{let v=vector(ws),len=Math.sqrt([...v.values()].reduce((a,b)=>a+b*b,0)),dot=0;for(let [w,x] of qv)dot+=x*(v.get(w)||0);return ql&&len?dot/(ql*len):0})}
 // 4x4 spatial luminance and normalized RGB histograms. Image similarity is not object recognition.
 function describe(src,tile){return new Promise(resolve=>{let im=new Image();im.onload=()=>{try{let c=document.createElement('canvas');c.width=c.height=48;let ctx=c.getContext('2d');if(tile!==undefined){let w=im.width/2,h=im.height/2;ctx.drawImage(im,tile%2*w,Math.floor(tile/2)*h,w,h,0,0,48,48)}else ctx.drawImage(im,0,0,48,48);let d=ctx.getImageData(0,0,48,48).data,hist=Array(24).fill(0),lum=Array(16).fill(0),count=Array(16).fill(0);for(let y=0;y<48;y++)for(let x=0;x<48;x++){let p=(y*48+x)*4,l=(d[p]*.299+d[p+1]*.587+d[p+2]*.114)/255;for(let ch=0;ch<3;ch++)hist[ch*8+Math.min(7,Math.floor(d[p+ch]/32))]++;let cell=Math.floor(y/12)*4+Math.floor(x/12);lum[cell]+=l;count[cell]++}resolve({hist:hist.map(v=>v/2304),lum:lum.map((v,i)=>v/count[i])})}catch{resolve(null)}};im.onerror=()=>resolve(null);im.src=src})}
 function similarity(a,b){if(!a||!b)return 0;let hist=1-a.hist.reduce((s,x,i)=>s+Math.abs(x-b.hist[i]),0)/6,lum=1-a.lum.reduce((s,x,i)=>s+Math.abs(x-b.lum[i]),0)/16;return Math.max(0,Math.min(1,.75*hist+.25*lum))}
 return {train,predict,tfidf,describe,similarity,examples};
})();
