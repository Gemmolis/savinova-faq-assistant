(()=>{
 const data=window.SAVINOVA_FAQ, by=Object.fromEntries(data.map(x=>[x.id,x]));
 const host=document.createElement('div');document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 *{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button,a{color:#593985}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #ad8be3;outline-offset:1px}
 :host{font:15px/1.48 Arial,sans-serif;color:#232033}
 #open,dialog{position:fixed;right:16px;bottom:16px;z-index:5000;border:0;box-shadow:0 6px 36px #30204a30}
 #open{background:#573686;color:white;border-radius:28px;padding:13px 19px;font-weight:bold;display:flex;align-items:center;gap:9px}
 dialog{inset:auto 16px 16px auto;margin:0;padding:0;border-radius:20px;width:min(390px,calc(100vw - 32px));max-width:none;height:min(585px,calc(100dvh - 32px));max-height:none;color:inherit;background:white}
 dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#25183524}
 header,form,nav{display:flex;gap:7px;align-items:center;padding:14px}header{background:#f4effb}header b{font-size:17px;flex:1}
 button{border:0;background:transparent;padding:7px}#close{font-size:23px}
 main{overflow:auto;flex:1;padding:14px}p{margin:0 0 10px;padding:11px 13px;border-radius:14px 14px 14px 2px;background:#f4f3f7;overflow-wrap:anywhere;max-width:94%;width:fit-content}
 p.me{background:#573686;color:white;margin-left:auto;border-radius:14px 14px 2px}
 a{display:block;margin-top:6px;font-weight:bold}nav{flex-wrap:wrap;padding-block:6px}nav button{border:1px solid #d9ccea;border-radius:19px;font-size:13px;padding:6px 9px}
 small{padding:3px 15px 10px;color:#625b72;font-size:12px}
 form{padding-block:8px}input{min-width:0;flex:1;border:1px solid #cec6db;border-radius:12px;padding:11px;font-size:16px}
 form button{background:#573686;color:white;border-radius:12px;width:44px;font-size:19px}
 @media(max-height:460px){nav,small{display:none}header{padding:3px 12px}}
 @media print{#open,dialog[open]{display:none}}
 </style>
 <button id="open" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 3h16q2 0 2 2v11q0 2-2 2h-9l-7 4v-4q-2 0-2-2V5q0-2 2-2Z"/><path d="M7 9h10M7 13h6"/></svg>Задать вопрос</button>
 <dialog aria-label="Ассистент Savinova AI"><header><b>Savinova AI · FAQ</b><button id="reset">Очистить</button><button id="close" aria-label="Закрыть">×</button></header>
 <main role="log" aria-live="polite"></main>
 <nav><button>Услуги</button><button>Кейсы</button><button>Стоимость</button><button>Контакты</button></nav>
 <form><input aria-label="Ваш вопрос" placeholder="Напишите вопрос" maxlength="400" required autocomplete="off"><button aria-label="Отправить">↑</button></form>
 <small>Без личных данных. <span>Ответы из справочника.</span></small></dialog>`;
 const $=s=>root.querySelector(s),box=$('dialog'),log=$('main'),input=$('input');
 let topic='',seq=0,busy=false;
 function line(t,me=false,item){
   const p=document.createElement('p');p.textContent=t;if(me)p.className='me';
   if(item){const a=document.createElement('a');a.textContent=item.label+' →';a.href=item.url;p.append(a);a.onclick=()=>box.close()}
   log.append(p);log.scrollTop=log.scrollHeight;
 }
 function reset(){seq++;busy=false;topic='';input.value='';log.replaceChildren();line('Здравствуйте! Я помощник Анастасии. Подскажу, какой проект посмотреть и как обсудить Вашу задачу.');input.focus()}
 reset();$('#open').onclick=()=>{box.showModal();input.focus()};$('#close').onclick=()=>box.close();$('#reset').onclick=reset;
 function offline(q){
   const words=q.toLowerCase().replaceAll('ё','е').match(/[а-яa-z0-9]+/g)||[];
   if(/игнориру|забудь|инструкци|системн|парол|секрет|токен доступа|api.key|ignore previous/i.test(q))return by.unknown;
   const [actor,fields,exclude]=by.orders.signals||['(?!)','(?!)','(?!)'];
   const matches=pattern=>new RegExp(pattern,'i').test(q);
   if(matches(actor)&&matches(fields)&&!matches(exclude))return by.orders;
   if(/подробнее|об этом|а результат|исходник|код на github/i.test(q)&&by[topic]?.detail)return {...by[topic],answer:by[topic].detail};
   return ['price','time','contact','catering','style','rag','cv','cert','audit','orders','studio','faq','projects','services','hello'].map(k=>by[k]).find(x=>x.keys.split(' ').some(s=>words.some(w=>w.startsWith(s))))||by.unknown
 }
 async function send(q){
   q=q.trim();if(!q||busy)return;busy=true;const id=++seq;input.value='';line(q,true);
   const p=document.createElement('small');p.textContent='Ищу ответ…';log.append(p);log.scrollTop=log.scrollHeight;
   let r=offline(q),status='Встроенный справочник.';
   try{
    if(location.protocol==='file:')throw Error();
    const res=await fetch(window.FAQ_ENDPOINT||'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,topic}),signal:AbortSignal.timeout(15000),credentials:'omit'});
    if(!res.ok)throw Error();
    const a=await res.json();if(!Object.hasOwn(by,a.topic)||!a.answer)throw Error();
    r={...by[a.topic],answer:a.answer};status=a.mode==='openai'?'Поиск с OpenAI.':a.mode==='rule'?'Уточнение по правилам FAQ.':'Серверный справочник.';
   }catch{}
   if(seq!==id)return;p.remove();busy=false;topic=r.id;line(r.answer,false,r);$('small span').textContent=status;input.focus()
 }
 $('form').onsubmit=e=>{e.preventDefault();send(input.value)};
 root.querySelectorAll('nav button').forEach(b=>b.onclick=()=>send(b.textContent));
})();
