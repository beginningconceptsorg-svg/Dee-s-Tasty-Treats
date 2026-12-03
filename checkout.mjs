export function checkoutForm(shop, esc, areaLink) {
  const options = shop.areas.map(a => '<option>'+esc(a)+'</option>').join('');
  const demo = shop.transferDemo;
  return `<form id="delivery-form">
    <label>Name<input name="name" autocomplete="name" required maxlength="100"></label>
    <label>Contact number<input name="phone" type="tel" autocomplete="tel" required maxlength="35"></label>
    <label>Delivery method<select name="method"><option value="local">Local delivery</option><option value="knutsford">Knutsford Express</option></select></label>
    <section data-group="local"><label>Delivery area<select name="area" required><option value="">Choose an area</option>${options}</select></label>
    <p class="muted">Outside these areas? ${areaLink}</p>
    <label>Delivery address or landmark<textarea name="address" rows="2" maxlength="600" required></textarea></label></section>
    <section data-group="knutsford" hidden><label>Preferred Knutsford Express collection depot<input name="depot" maxlength="120"></label><p class="muted">Dee will confirm the depot, dispatch date, collection arrangements and courier fee before you pay.</p></section>
    <label>Food allergies<select name="allergy" required><option value="">Choose an answer</option><option>No known food allergies</option><option>I have a food allergy</option><option>Prefer not to disclose</option></select></label>
    <section data-group="allergies" hidden><label>What should Dee know about your allergy?<textarea name="allergyDetails" rows="2" maxlength="400"></textarea></label><p class="muted">Your answer will be included in your request. Please discuss ingredients and preparation with Dee before ordering.</p></section>
    <label>Order notes (optional)<textarea name="notes" rows="2" maxlength="600"></textarea></label>
    ${demo.enabled ? `<label>Payment preference<select name="payment"><option value="confirm">Confirm with Dee</option><option value="demo">Try bank transfer (demo)</option></select></label>
    <section class="demo-panel" data-group="bank" hidden><h3>Bank transfer demo</h3><p>Use a sample receipt only. These fictional details cannot accept payments.</p>
    <dl><dt>Bank</dt><dd>${esc(demo.bank)}</dd><dt>Account name</dt><dd>${esc(demo.accountName)}</dd><dt>Demo account</dt><dd>${esc(demo.account)}</dd></dl>
    <label>Sample transfer reference<input name="reference" maxlength="80" placeholder="e.g. DEMO-12345"></label>
    <label>Choose a sample receipt<input id="receipt" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"></label>
    <small>JPG, PNG, WebP or PDF · up to 10 MB. The file stays on this device until you share it.</small>
    <p role="status" id="receipt-status"></p><button class="secondary" type="button" id="clear-receipt" hidden>Remove sample receipt</button></section>` : ''}
    <p class="muted">Dee will confirm payment details with your order.</p>
    <div class="actions"><button class="gold" type="submit">Review request</button><button class="secondary" type="button" data-action="bag">Back to bag</button></div></form>`;
}
export function updateSections(form,receipt) {
  const value = key => form.elements.namedItem(key)?.value;
  const visible = {local:value('method')==='local',knutsford:value('method')==='knutsford',allergies:value('allergy')==='I have a food allergy',bank:value('payment')==='demo'};
  for (const section of form.querySelectorAll('[data-group]')) {
    const active=visible[section.dataset.group];
    section.hidden=!active;
    for(const field of section.querySelectorAll('input,select,textarea')) {
      field.disabled=!active;
      field.required=active && (field.type!=='file' || !receipt);
    }
  }
  if(form.querySelector('#receipt-status')){
    form.querySelector('#receipt-status').textContent=receipt?'Selected: '+receipt.name:'';
    form.querySelector('#clear-receipt').hidden=!receipt;
  }
}
export function receiptIssue(file) {
  if(!file || !file.size)return 'Choose a non-empty sample receipt.';
  if(file.size>10*1024*1024)return 'Choose a file of 10 MB or less.';
  const types={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'};
  const type=types[file.name.toLowerCase().split('.').pop()];
  return type && (!file.type || file.type===type)?'':'Choose a JPG, PNG, WebP or PDF receipt.';
}
