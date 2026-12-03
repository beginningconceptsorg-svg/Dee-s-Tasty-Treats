export const money = value => 'J$' + value.toLocaleString('en-JM');
export const subtotalLabel = shop => shop.pricingStatus === 'approved' ? 'Item subtotal' : 'Estimated item subtotal';
export function orderOpen(shop, date = new Date()) {
  const weekday = new Intl.DateTimeFormat('en-US', {weekday:'long', timeZone:shop.timeZone}).format(date);
  return shop.orderDays.includes(weekday);
}
export function orderDaysLabel(days) {
  const week = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  return days.length > 2 && days.every((day,i) => day === week[(week.indexOf(days[0])+i)%7]) ? days[0]+'–'+days.at(-1) : days.join(', ');
}
export function restore(shop, raw) {
  const bag = {};
  for (const {id} of shop.products) {
    const n = raw?.[id];
    if (Number.isSafeInteger(n) && n > 0 && n <= 999) bag[id] = n;
  }
  return bag;
}
export function summary(shop, bag) {
  const lines = shop.products.filter(p=>bag[p.id]).map(p=>({...p,quantity:bag[p.id],total:p.priceJMD*bag[p.id]}));
  return {lines,count:lines.reduce((n,p)=>n+p.quantity,0),total:lines.reduce((n,p)=>n+p.total,0),soldOut:lines.some(p=>!p.available)};
}
export function orderText(shop, bag, fields, date=new Date()) {
  const {lines,total}=summary(shop,bag);
  const courier=fields.method==='knutsford';
  return [courier ? (orderOpen(shop,date)?'Hi Dee! I’d like to request these treats for collection via Knutsford Express.':'Hi Dee! Are these treats available for the next dispatch via Knutsford Express?') : orderOpen(shop,date) ? 'Hi Dee! I’d like to request these treats for '+shop.deliveryDay+' delivery.' : 'Hi Dee! Could you let me know whether these treats are available for the next delivery?', '',
    ...lines.map(p=>p.quantity+' × '+p.name+' at '+money(p.priceJMD)+' = '+money(p.total)), '',
    subtotalLabel(shop)+': '+money(total),courier?'Courier fee and dispatch date: Please confirm':'Delivery fee: Please confirm','',
    'Name: '+fields.name,'Contact: '+fields.phone,...(courier?['Delivery: Knutsford Express','Preferred collection depot: '+fields.depot]:['Area: '+fields.area,'Address or landmark: '+fields.address]),
    'Food allergies: '+fields.allergy, ...(fields.allergy==='I have a food allergy'?['Allergy details: '+fields.allergyDetails,'Please confirm whether you can accommodate this allergy.']:[]),
    ...(fields.payment==='demo'?['Payment demo only — no transfer made.','Sample reference: '+fields.reference,'I selected a sample receipt to share separately.']:[]),
    ...(fields.notes ? ['Notes: '+fields.notes] : []),'','Please confirm availability, the final total and how to pay. Thank you!'].join('\n');
}
export const whatsappLink = (shop,message) => 'https://wa.me/'+shop.whatsapp+'?text='+encodeURIComponent(message).replace(/'/g,'%27');
