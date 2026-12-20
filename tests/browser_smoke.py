from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import shutil,tempfile,threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def main():
 screenshots=ROOT/'browser-checks';screenshots.mkdir(exist_ok=True)
 with tempfile.TemporaryDirectory()as temp:
  shutil.copytree(ROOT/'dist',Path(temp)/'rentaldesk');server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=temp));threading.Thread(target=server.serve_forever,daemon=True).start()
  try:
   with sync_playwright()as p:
    browser=p.chromium.launch();page=browser.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/assets/tool-metrics.js',lambda r:r.fulfill(status=200,body=''))
    page.goto(f'http://127.0.0.1:{server.server_port}/rentaldesk/');page.wait_for_function("document.querySelector('#status').textContent.includes('Source summaries reviewed')");assert page.locator('#province option').count()==13;assert page.locator('#results article').count()==2
    page.locator('#building-city').select_option('vancouver')
    assert 'unresolved' in page.locator('#building-scope').inner_text()
    assert page.locator('#building form').get_attribute('action')=='/buildingreport/'
    page.locator('#building-city').select_option('toronto')
    assert 'RentSafeTO' in page.locator('#building-scope').inner_text()
    page.locator('#province').select_option('ON');page.locator('#compare').select_option('QC');assert 'final rental period' in page.locator('#results').inner_text();assert 'cannot require' in page.locator('#results').inner_text();page.locator('#topic').select_option('rent');page.locator('#province').select_option('YT');assert 'December 1, 2026' in page.locator('#results').inner_text();page.locator('#checklist input').first.check()
    page.locator('#swap').click()
    assert page.locator('#province').input_value()=='QC'
    assert page.locator('#checklist input').first.is_checked()
    assert page.locator('#done-count').inner_text().startswith('1 of')
    page.locator('#topic').select_option('deposit')
    assert not page.locator('#checklist input').first.is_checked()
    page.locator('#topic').select_option('rent')
    page.locator('#swap').click()
    assert page.locator('#checklist input').first.is_checked()
    assert 'province=YT&compare=QC&topic=rent' in page.url
    with page.expect_download()as download:page.locator('#export').click()
    assert download.value.suggested_filename.endswith('.txt');page.reload();page.wait_for_function("document.querySelector('#status').textContent.includes('Source summaries reviewed')");assert page.locator('#province').input_value()=='YT';assert not page.locator('#checklist input').first.is_checked();page.screenshot(path=str(screenshots/'desktop.png'),full_page=True);page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.screenshot(path=str(screenshots/'mobile.png'),full_page=True);assert not errors,errors;browser.close()
  finally:server.shutdown()
if __name__=='__main__':main()
