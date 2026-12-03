from playwright.sync_api import sync_playwright
from pathlib import Path
import json,mimetypes
root=Path(__file__).resolve().parents[1]
base='https://bakery.test/Dee-s-Tasty-Treats/'
cat=json.loads((root/'catalogue.json').read_text())
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
 p=browser.new_page(reduced_motion='reduce')
 state={'sold':False,'approved':False}
 def serve(r):
  url=r.request.url
  if url.startswith('https://wa.me/'):
   return r.fulfill(body='Mock WhatsApp handoff')
  assert url.startswith(base),url
  path=url[len(base):].split('?')[0] or 'index.html'
  if path=='catalogue.json':
   data=json.loads(json.dumps(cat))
   if state['sold']: next(v for v in data['products'] if v['id']=='gizzada')['available']=False
   if state['approved']: data['pricingStatus']='approved'
   return r.fulfill(json=data)
  file=root/path
  if not file.exists():return r.fulfill(status=404)
  return r.fulfill(path=file,content_type=mimetypes.guess_type(file)[0] or 'application/octet-stream')
 p.context.route('**/*',serve)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.clock.set_fixed_time('2026-12-04T04:59:00Z')
 def click(label):p.get_by_role('button',name=label,exact=True).click()
 def bag():p.locator('header [data-bag]').click()
 def close():click('Close')
 def nooverflow():
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
  assert p.locator('dialog').evaluate('(e)=>!e.open || e.scrollWidth<=e.clientWidth')
 for width in [320,360,390,430,768,1440]:
  p.set_viewport_size({'width':width,'height':850})
  p.goto(base);p.locator('.card').first.wait_for()
  p.evaluate('localStorage.clear()');p.reload();p.locator('.card').first.wait_for()
  assert p.locator('.card').count()==9
  for img in p.locator('.photo img').all():
   img.scroll_into_view_if_needed();img.evaluate('(img)=>img.decode()')
  p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
  if width in (390,1440):p.screenshot(path='qa/dees-'+('mobile' if width==390 else 'desktop')+'.png',animations='disabled')
  nooverflow();bag();assert 'Your bag is empty' in p.locator('#panel').inner_text();close()
  click('Add Gizzada');click('Increase Gizzada quantity');click('Add Banana Bread')
  assert '3 items · J$800' in p.locator('#bar').inner_text()
  bag();nooverflow();assert 'J$800' in p.locator('.total').inner_text()
  click('Continue to delivery details');click('Review request');assert p.locator('input:invalid').count()>0
  p.get_by_label('Name',exact=True).fill('Demo Customer');p.get_by_label('Contact number').fill('5550100');p.get_by_label('Delivery area').select_option('Lucea')
  p.get_by_role('combobox',name='Food allergies',exact=True).select_option(label='No known food allergies')
  address='Near '+('a'*190);p.get_by_label('Delivery address or landmark').fill(address)
  p.get_by_label('Order notes (optional)').fill("Bread & Dee's treats");p.set_viewport_size({'width':width,'height':345});nooverflow()
  click('Review request');nooverflow()
  from urllib.parse import urlparse,parse_qs
  url=p.locator('#send').get_attribute('href');msg=parse_qs(urlparse(url).query)['text'][0]
  assert url.startswith('https://wa.me/18768607489?') and "Bread & Dee's treats" in msg and address in msg
  assert '2 × Gizzada at J$250 = J$500' in msg and 'Estimated item subtotal: J$800' in msg and '1 × Banana Bread at J$300 = J$300' in msg
  click('Edit delivery details');assert p.get_by_label('Delivery address or landmark').input_value()==address
  p.get_by_label('Order notes (optional)').fill('');click('Review request');assert 'Notes:' not in p.locator('.review').inner_text()
  with p.expect_popup() as pop:p.locator('#send').click()
  pop.value.close();assert 'J$800' in p.locator('.review').inner_text()
  assert 'Demo' not in p.evaluate('JSON.stringify(localStorage)')
  click('Edit bag');p.locator('#panel [aria-label="Decrease Gizzada quantity"]').click()
  assert 'J$550' in p.locator('.total').inner_text()
  click('Remove Banana Bread');p.reload();bag();assert 'J$250' in p.locator('.total').inner_text()
  print(width,'passed',flush=True)
 state['sold']=True;p.reload();bag();assert p.get_by_role('button',name='Continue to delivery details').is_disabled();assert 'sold-out' in p.locator('#panel').inner_text()
 state.update(sold=False,approved=True);p.clock.set_fixed_time('2026-12-04T05:00:01Z');p.reload();bag();assert 'Item subtotal' in p.locator('.total').inner_text() and 'Estimated' not in p.locator('.total').inner_text()
 click('Ask Dee about the next delivery');p.get_by_label('Name',exact=True).fill('Test');p.get_by_label('Contact number').fill('555');p.get_by_label('Delivery area').select_option('Green Island');p.get_by_label('Delivery address or landmark').fill('Landmark');p.get_by_role('combobox',name='Food allergies',exact=True).select_option(label='Prefer not to disclose');click('Review request')
 assert 'next delivery?' in p.locator('.review').inner_text() and p.locator('#send').inner_text()=='Ask Dee about the next delivery'
 assert not p.locator('#sample').inner_text() and not errors,errors
 click('Edit delivery details')
 p.set_viewport_size({'width':320,'height':560})
 p.get_by_label('Delivery method').select_option('knutsford')
 p.get_by_label('Preferred Knutsford Express collection depot').fill('Kingston')
 p.get_by_role('combobox',name='Food allergies',exact=True).select_option(label='I have a food allergy')
 click('Review request');assert p.locator('[name=allergyDetails]:invalid').count()==1
 p.get_by_label('What should Dee know about your allergy?').fill('Peanuts & sesame')
 p.get_by_label('Payment preference').select_option('demo')
 assert p.get_by_text('DEMO-ONLY-0000').is_visible()
 p.get_by_label('Sample transfer reference').fill('DEMO-12345')
 sample={'name':'demo.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4 demo'}
 p.locator('#receipt').set_input_files({'name':'demo.txt','mimeType':'text/plain','buffer':b'test'})
 assert p.locator('#receipt').evaluate('(e)=>!e.validity.valid')
 p.locator('#receipt').set_input_files(sample);click('Remove sample receipt')
 click('Review request');assert p.locator('#receipt:invalid').count()==1
 p.locator('#receipt').set_input_files(sample);nooverflow();click('Review request')
 text=p.locator('.review').inner_text()
 for phrase in ['next dispatch','Knutsford Express','Kingston','Peanuts & sesame','DEMO-12345','no transfer made']:assert phrase in text
 assert 'Landmark' not in text and 'Green Island' not in text
 assert parse_qs(urlparse(p.locator('#send').get_attribute('href')).query)['text'][0]==text
 assert p.locator('#send').get_attribute('href').startswith('https://wa.me/18768607489?')
 assert 'demo.pdf' in p.locator('#panel').inner_text() and 'Peanuts' not in p.evaluate('JSON.stringify(localStorage)')
 click('Edit delivery details');assert 'demo.pdf' in p.locator('#receipt-status').inner_text()
 p.get_by_label('Payment preference').select_option('confirm');p.get_by_role('combobox',name='Food allergies',exact=True).select_option(label='Prefer not to disclose')
 click('Review request');assert 'DEMO-12345' not in p.locator('.review').inner_text() and 'Peanuts' not in p.locator('.review').inner_text()
 print('Knutsford, allergy declaration, demo receipt validation, removal, draft retention and WhatsApp destination passed.')
 p.on('dialog',lambda d:d.accept());click('Start a new order');bag();assert 'Your bag is empty' in p.locator('#panel').inner_text()
 browser.close();print('Sold-out, approved pricing, Jamaica midnight boundary and new order passed.')
