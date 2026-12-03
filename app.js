import {checkoutForm, updateSections, receiptIssue} from './checkout.mjs';
import {money,subtotalLabel,orderOpen,orderDaysLabel,restore,summary,orderText,whatsappLink} from './order.mjs';
const $ = s=>document.querySelector(s);
const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shop = await fetch('./catalogue.json').then(r=>{if(!r.ok)throw Error('Menu unavailable');return r.json()}).catch(()=>{
  $('#products').innerHTML='<p>The menu could not load. Refresh this page or use the WhatsApp link below to ask Dee about the menu.</p>';
  return null;
});
if (shop) initialise(shop);
function initialise(shop) {
  const key='dees-treats-bag-v1', dialog=$('dialog'), panel=$('#panel');
  const icons={bag:'<path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18m-13 5h3"/>',truck:'<path d="M2 5h12v12H2zm12 5h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'};
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[el.dataset.icon]+'</svg>'});
  function load(){try{return restore(shop,JSON.parse(localStorage.getItem(key)))}catch{return {}}}
  let receipt=null;
  let bag=load(), fields={}, stage='', detail='', openState=orderOpen(shop);
  function save(){try{localStorage.setItem(key,JSON.stringify(bag))}catch{}}
  const product=id=>shop.products.find(p=>p.id===id);
  const button=(action,label,cls='secondary',extra='')=>'<button class="'+cls+'" data-action="'+action+'" '+extra+'>'+label+'</button>';
  const link=(msg,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(whatsappLink(shop,msg))+'">'+esc(label)+'</a>';
  function controls(p){
    if(!p.available)return '<button class="add" disabled>Sold out</button>';
    const n=bag[p.id]||0;
    const attr='data-id="'+esc(p.id)+'" aria-label="';
    if(!n)return button('plus','+ Add','add',attr+'Add '+esc(p.name)+'"');
    return '<div class="stepper">'+button('minus','−','',attr+'Decrease '+esc(p.name)+' quantity"')+'<span>'+n+'</span>'+button('plus','+','',attr+'Increase '+esc(p.name)+' quantity" '+(n>=999?'disabled':''))+'</div>';
  }
  function price(p){return '<span class="price"><b>'+money(p.priceJMD)+'</b> · '+esc(p.portion)+'</span>'}
  function menu(){
    $('#products').innerHTML=shop.products.map(p=>'<article class="card"><button class="photo" data-action="detail" data-id="'+esc(p.id)+'" aria-label="View '+esc(p.name)+' details"><img loading="lazy" decoding="async" src="'+esc(p.smallImage)+'" srcset="'+esc(p.smallImage)+' 640w, '+esc(p.image)+' 1448w" sizes="(max-width:440px) 91vw, (max-width:800px) 45vw, 360px" alt="'+esc(p.alt)+'"></button><div class="card-body"><h3>'+esc(p.name)+'</h3><p class="desc">'+esc(p.description)+'</p><div class="buy">'+price(p)+'<div data-controls="'+esc(p.id)+'">'+controls(p)+'</div></div></div></article>').join('');
  }
  const regular=()=>orderOpen(shop);
  const closedAction='Ask Dee about the next delivery';
  function windowNote(){return regular()?'':'<p class="notice">Regular ordering reopens on '+esc(shop.orderDays[0])+'. You can ask Dee about the next delivery.</p>'}
  function refresh(){
    const {count,total}=summary(shop,bag);
    $('#count').textContent=count; $('#bar').textContent='View bag · '+count+(count===1?' item':' items')+' · '+money(total);
    $('#bar').hidden=count===0; document.body.classList.toggle('has-bag',count>0);
    document.querySelectorAll('[data-controls]').forEach(el=>el.innerHTML=controls(product(el.dataset.controls)));
  }
  function show(which,reset=true){
    stage=which; if(!dialog.open){dialog.showModal();document.body.classList.add('modal-open')}
    const {lines,count,total,soldOut}=summary(shop,bag);
    const totalBlock='<div class="total"><b>'+subtotalLabel(shop)+'</b><b>'+money(total)+'</b></div><p class="muted">Delivery fee to be confirmed by Dee.</p>';
    let title,html;
    if(which==='detail'){
      const p=product(detail);title=p.name;html='<img class="detail-photo" src="'+esc(p.image)+'" alt="'+esc(p.alt)+'"><p>'+esc(p.description)+'</p><div class="buy">'+price(p)+controls(p)+'</div>';
    }else if(which==='bag'){
      title='Your bag';html=count?lines.map(p=>'<div class="bag-row"><img src="'+esc(p.smallImage)+'" alt=""><div><h3>'+esc(p.name)+'</h3><p class="muted">'+esc(p.portion)+' · '+money(p.priceJMD)+' each</p><div class="buy">'+controls(p)+'<strong>'+money(p.total)+'</strong></div>'+button('remove','Remove','plain','data-id="'+esc(p.id)+'" aria-label="Remove '+esc(p.name)+'"')+'</div></div>').join('')+totalBlock+windowNote()+(soldOut?'<p class="notice">Please remove sold-out items before continuing.</p>':'')+'<div class="actions">'+button('delivery',regular()?'Continue to delivery details':closedAction,'gold',soldOut?'disabled':'')+'</div>':'<p>Your bag is empty. Choose a treat to get started.</p><div class="actions">'+button('shop','Shop the treats','gold')+'</div>';
    }else if(which==='delivery'){
      if(!count||soldOut)return show('bag');
      title='Delivery details';html=checkoutForm(shop,esc,link('Hi Dee! Could you confirm delivery availability in my area?','Ask Dee about availability'));
    }else{
      if(!count||soldOut)return show('bag');
      title='Review your request'; const msg=orderText(shop,bag,fields);
      html=windowNote()+'<pre class="review">'+esc(msg)+'</pre><p class="muted">Delivery fee to be confirmed by Dee. Dee will confirm payment details with your order.</p><div class="actions"><a class="gold" id="send" target="_blank" rel="noopener noreferrer" href="'+esc(whatsappLink(shop,msg))+'">'+(regular()?'Send order request on WhatsApp':closedAction)+'</a>'+button('copy','Copy order message')+(receipt && fields.payment==='demo' ? '<p class="notice">Your sample receipt stays on this device. In Dee’s WhatsApp chat, tap Attach and choose '+esc(receipt.name)+'.</p>'+(navigator.canShare?.({files:[receipt]})?button('share-receipt','Share sample receipt…'):'') : '')+button('delivery','Edit delivery details')+button('bag','Edit bag')+button('new','Start a new order','plain')+'</div><p id="copy-status" role="status"></p>';
    }
    $('#dialog-title').textContent=title;panel.innerHTML=html;
    if(which==='delivery')for(const [k,v] of Object.entries(fields)){const input=panel.querySelector('[name="'+k+'"]');if(input)input.value=v}
    if(which==='delivery')updateSections($('#delivery-form'),receipt);
    if(reset){dialog.scrollTop=0;$('#dialog-title').focus({preventScroll:true})}
  }
  function change(action,id){
    const p=product(id);if(!p||(!p.available&&action==='plus'))return;
    const qty=action==='remove'?0:Math.max(0,Math.min(999,(bag[id]||0)+(action==='plus'?1:-1)));
    if(qty)bag[id]=qty;else delete bag[id];
    save();refresh();if(dialog.open)show(stage,false);
    const scope=dialog.open?dialog:$('#products');
    const next=scope.querySelector('[data-action="'+action+'"][data-id="'+CSS.escape(id)+'"]:not(:disabled)')||scope.querySelector('[data-id="'+CSS.escape(id)+'"][data-action="plus"]')||(dialog.open?$('#dialog-title'):null);
    next?.focus({preventScroll:true});$('#status').textContent=p.name+' quantity '+qty+'. '+$('#bar').textContent;
    $('#count').classList.remove('pulse');void $('#count').offsetWidth;$('#count').classList.add('pulse');
  }
  document.addEventListener('click',async e=>{
    const el=e.target.closest('[data-action],[data-bag],#send,.mobile-nav a');if(!el)return;
    if(el.closest('.mobile-nav')){$('.mobile-nav').open=false;return}
    if(el.hasAttribute('data-bag'))return show('bag');
    const a=el.dataset.action;
    if(el.id==='send'){el.href=whatsappLink(shop,orderText(shop,bag,fields));return}
    if(['plus','minus','remove'].includes(a))return change(a,el.dataset.id);
    if(a==='detail'){detail=el.dataset.id;return show(a)}
    if(['bag','delivery'].includes(a))return show(a);
    if(a==='share-receipt' && receipt){
      try{await navigator.share({files:[receipt]})}catch(error){if(error.name!=='AbortError')$('#copy-status').textContent='Attach the sample receipt from Dee’s WhatsApp chat.'}return;
    }
    if(a==='copy'){
      const msg=orderText(shop,bag,fields);
      try{await navigator.clipboard.writeText(msg);$('#copy-status').textContent='Order message copied.'}
      catch{const t=document.createElement('textarea');t.value=msg;t.setAttribute('aria-label','Order message to copy');$('#copy-status').replaceChildren(t);t.focus();t.select();if(document.execCommand('copy'))$('#copy-status').textContent='Order message copied.'}return;
    }
    if(a==='new'&&!confirm('Clear your bag and delivery details to start a new order?'))return;
    if(a==='new'){receipt=null;fields={};bag={};save();refresh()}
    dialog.close();if(a==='shop'||a==='new')location.hash='menu';
  });
  dialog.addEventListener('close',()=>{stage='';document.body.classList.remove('modal-open')});
  panel.addEventListener('input',e=>{if(e.target.name){fields[e.target.name]=e.target.value;e.target.setCustomValidity('')}});
  panel.addEventListener('change',e=>{
    const form=e.target.form;if(!form)return;
    if(e.target.id==='receipt'){
      const file=e.target.files[0];const issue=receiptIssue(file);
      receipt=issue?null:file;e.target.setCustomValidity(issue);
      if(issue)e.target.reportValidity();
    }
    if(e.target.name==='payment' && e.target.value!=='demo'){
      receipt=null;form.elements.reference.value='';delete fields.reference;
      const input=form.querySelector('#receipt');input.value='';input.setCustomValidity('');
    }
    updateSections(form,receipt);
  });
  panel.addEventListener('click',e=>{
    if(e.target.id!=='clear-receipt')return;
    receipt=null;const input=$('#receipt');input.value='';input.setCustomValidity('');updateSections(input.form,receipt);
  });
  panel.addEventListener('submit',e=>{
    e.preventDefault(); for(const input of e.target.querySelectorAll('[required]')){if(input.type!=='file' && !input.value.trim()){input.setCustomValidity('Please complete this field.');input.reportValidity();return}}
    fields=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]));show('review');
  });
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){bag=load();refresh();if(dialog.open&&stage!=='delivery')show(stage,false)}});
  function syncWindow(){const now=regular();if(now!==openState){openState=now;if(dialog.open&&['bag','review'].includes(stage))show(stage,false)}}
  document.addEventListener('visibilitychange',syncWindow);setInterval(syncWindow,30000);
  document.querySelectorAll('[data-name]').forEach(el=>el.textContent=shop.name);
  document.title=shop.name+' | Hanover bakery';$('.tagline').textContent=shop.tagline;
  $('#days').textContent=orderDaysLabel(shop.orderDays);$('#delivery-day').textContent='Every '+shop.deliveryDay;$('#areas').textContent=shop.areas.join(' & ');
  if(shop.pricingStatus!=='approved')$('#sample').textContent='Sample prices · final total confirmed by Dee';
  $('#contact').href=whatsappLink(shop,'Hi Dee! I’d like to ask about your tasty treats.');$('#contact').textContent='WhatsApp Dee · '+shop.whatsapp.replace(/^1(\d{3})(\d{3})(\d{4})$/,'$1-$2-$3');
  menu();refresh();
}
