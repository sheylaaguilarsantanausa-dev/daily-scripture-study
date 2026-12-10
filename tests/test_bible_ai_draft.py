"""Draft-only integration checks: no deployment, real draft auth/usage, mocked model output.
Run: python3 -m unittest discover -s tests -p 'test_bible_ai_draft.py' -v
"""
import concurrent.futures
import json
import os
from pathlib import Path
import secrets
import subprocess
import time
import unittest
import uuid
import requests

ROOT = Path(__file__).resolve().parents[1]
LOCAL = 'http://127.0.0.1:8001'
FUNCTION = 'http://127.0.0.1:8765'
TMP = Path('/tmp/browser/bible-ai')

class BibleAIDraftTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        TMP.mkdir(parents=True, exist_ok=True)
        cls.service = os.environ['SUPABASE_SERVICE_ROLE_KEY']
        cls.anon = os.environ['SUPABASE_ANON_KEY']
        cls.admin = {'apikey': cls.service, 'Authorization': 'Bearer ' + cls.service}
        cls.password = secrets.token_urlsafe(24)
        cls.email = 'ai-quota-' + uuid.uuid4().hex + '@example.com'
        created = requests.post(LOCAL + '/auth/v1/admin/users', headers=cls.admin,
            json={'email': cls.email, 'password': cls.password, 'email_confirm': True}, timeout=20)
        if created.status_code != 200:
            raise RuntimeError('Draft test account creation failed')
        cls.uid = created.json()['id']
        signed = requests.post(LOCAL + '/auth/v1/token?grant_type=password', headers={'apikey':cls.anon},
            json={'email':cls.email,'password':cls.password}, timeout=20)
        if signed.status_code != 200:
            raise RuntimeError('Draft test login failed')
        cls.token = signed.json()['access_token']
        runner = TMP / 'local_function.ts'
        runner.write_text('''const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith('https://ai.gateway.lovable.dev/')) return Response.json({choices:[{message:{content:'[]'}}]});
  if (url.startsWith('https://bible-api.com/')) return Response.json({verses:[{verse:1,text:'In the beginning God created the heaven and the earth.'}]});
  return originalFetch(input, init);
};
const {handler} = await import(''' + json.dumps(str(ROOT / 'supabase/functions/bible-ai/index.ts')) + ''');
Deno.serve({hostname:'127.0.0.1',port:8765},handler);
''')
        env = dict(os.environ, SUPABASE_URL=LOCAL, LOVABLE_API_KEY='local-mock-only')
        cls.log = open(TMP / 'function.log','w')
        cls.server = subprocess.Popen(['deno','run','--allow-net','--allow-env','--allow-read',str(runner)], env=env, stdout=cls.log, stderr=cls.log)
        for _ in range(180):
            if cls.server.poll() is not None:
                raise RuntimeError('Local function stopped; inspect /tmp/browser/bible-ai/function.log')
            try:
                requests.options(FUNCTION, timeout=1)
                break
            except requests.ConnectionError:
                time.sleep(0.5)
        else:
            raise RuntimeError('Local function did not start')

    @classmethod
    def tearDownClass(cls):
        cls.server.terminate()
        cls.server.wait(timeout=10)
        cls.log.close()
        requests.delete(LOCAL + '/auth/v1/admin/users/' + cls.uid, headers=cls.admin, timeout=20)

    def invoke(self, body, token=None):
        return requests.post(FUNCTION, headers={'Authorization':'Bearer '+(token or self.token)},json=body,timeout=30)

    def usage(self):
        response=requests.get(LOCAL+'/rest/v1/ai_daily_usage',headers=self.admin,params={'user_id':'eq.'+self.uid},timeout=20)
        self.assertEqual(response.status_code,200)
        return response.json()

    def test_01_authentication(self):
        self.assertEqual(requests.post(FUNCTION,json={'type':'summary'},timeout=20).status_code,401)
        self.assertEqual(self.invoke({'type':'summary'},self.anon).status_code,401)
        self.assertEqual(self.invoke({'type':'summary'},'invalid-token').status_code,401)
        self.assertEqual(self.usage(),[])

    def test_02_non_ai_passage_and_invalid_input(self):
        response=self.invoke({'type':'verse-passage','text':json.dumps({'book':'Genesis','chapter':1,'verseStart':1}),'language':'en'})
        self.assertEqual(response.status_code,200)
        self.assertEqual(len(response.json()['verses']),1)
        self.assertEqual(self.usage(),[])
        self.assertEqual(self.invoke({'type':'unknown'}).status_code,400)
        self.assertEqual(self.invoke({'type':'verse-passage','text':'not json'}).status_code,400)

    def test_03_multi_model_action_counts_once(self):
        response=self.invoke({'type':'character-verses','characterName':'Moses','language':'en'})
        self.assertEqual(response.status_code,200)
        self.assertEqual(self.usage()[0]['request_count'],1)

    def test_04_atomic_twenty_request_limit(self):
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            responses=list(pool.map(lambda _:self.invoke({'type':'summary','text':'Genesis 1','language':'en'}),range(25)))
        self.assertEqual(sum(r.status_code==200 for r in responses),19)
        self.assertEqual(sum(r.status_code==429 for r in responses),6)
        self.assertEqual(self.usage()[0]['request_count'],20)
        self.assertTrue(all(r.json().get('code')=='DAILY_AI_LIMIT' for r in responses if r.status_code==429))

    def test_05_usage_is_not_client_editable(self):
        headers={'apikey':self.anon,'Authorization':'Bearer '+self.token}
        url=LOCAL+'/rest/v1/ai_daily_usage?user_id=eq.'+self.uid
        self.assertEqual(requests.get(url,headers=headers,timeout=20).json()[0]['request_count'],20)
        # RLS can return a successful no-op for UPDATE/DELETE; assert the actual count survives each attempt.
        for operation in [lambda:requests.patch(url,headers=headers,json={'request_count':0},timeout=20),
                          lambda:requests.delete(url,headers=headers,timeout=20)]:
            operation()
            self.assertEqual(self.usage()[0]['request_count'],20)
        self.assertGreaterEqual(requests.post(LOCAL+'/rest/v1/ai_daily_usage',headers=headers,json={'user_id':self.uid,'request_count':0},timeout=20).status_code,400)
        self.assertGreaterEqual(requests.post(LOCAL+'/rest/v1/rpc/reserve_bible_ai_request',headers=headers,json={'p_user_id':self.uid},timeout=20).status_code,400)
        self.assertEqual(self.usage()[0]['request_count'],20)
        anonymous=requests.get(url,headers={'apikey':self.anon},timeout=20)
        self.assertTrue(anonymous.status_code >= 400 or anonymous.json() == [])

    def test_06_localized_limit_and_passage_after_limit(self):
        for language,word in [('en','tomorrow'),('pt','amanhã')]:
            updated=requests.patch(LOCAL+'/rest/v1/profiles?id=eq.'+self.uid,headers=self.admin,json={'preferred_language':language},timeout=20)
            self.assertLess(updated.status_code,300)
            response=self.invoke({'type':'summary','text':'Genesis 1','language':language})
            self.assertEqual(response.status_code,429)
            self.assertIn(word,response.json()['error'])
        response=self.invoke({'type':'verse-passage','text':json.dumps({'book':'Genesis','chapter':1,'verseStart':1}),'language':'pt'})
        self.assertEqual(response.status_code,200)
        self.assertEqual(self.usage()[0]['request_count'],20)

    def test_07_signed_in_ui_limit_and_phone_metadata(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            context=browser.new_context()
            page=context.new_page()
            # Route only the function HTTP request to the local, undeployed handler.
            context.route('**/functions/v1/bible-ai',lambda route:route.fulfill(response=route.fetch(url=FUNCTION)))
            page.goto('http://localhost:8080/auth',wait_until='domcontentloaded')
            page.get_by_label('Email',exact=True).fill(self.email)
            page.get_by_label('Password',exact=True).fill(self.password)
            page.get_by_role('button',name='Sign In',exact=True).click()
            page.wait_for_url('http://localhost:8080/')
            page.get_by_role('tab').filter(has_text='Estudos').click()
            search=page.get_by_placeholder('Pesquise tópicos, personagens, temas...')
            search.fill('Moses')
            search.press('Enter')
            page.get_by_text('Você atingiu o limite de 20 pedidos',exact=False).first.wait_for()
            page.screenshot(path=str(TMP/'signed-in-limit.png'))
            manifest=page.request.get('http://localhost:8080/manifest.webmanifest').json()
            self.assertEqual(manifest['name'],'Daily Bible Journey')
            self.assertEqual(manifest['display'],'standalone')
            for icon in manifest['icons']:
                self.assertEqual(page.request.get('http://localhost:8080'+icon['src']).status,200)
            self.assertEqual(page.locator('link[rel="apple-touch-icon"]').count(),1)
            self.assertEqual(page.evaluate('navigator.serviceWorker.getRegistrations().then(r=>r.length)'),0)
            page.set_viewport_size({'width':390,'height':844})
            page.screenshot(path=str(TMP/'phone.png'))
            browser.close()

    def test_08_another_user_can_still_use_ai_through_ui(self):
        from playwright.sync_api import sync_playwright
        email='ai-other-'+uuid.uuid4().hex+'@example.com'
        created=requests.post(LOCAL+'/auth/v1/admin/users',headers=self.admin,
            json={'email':email,'password':self.password,'email_confirm':True},timeout=20)
        self.assertEqual(created.status_code,200)
        other_id=created.json()['id']
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(headless=True)
                context=browser.new_context()
                context.route('**/functions/v1/bible-ai',lambda route:route.fulfill(response=route.fetch(url=FUNCTION)))
                page=context.new_page()
                page.goto('http://localhost:8080/auth')
                page.get_by_label('Email',exact=True).fill(email)
                page.get_by_label('Password',exact=True).fill(self.password)
                page.get_by_role('button',name='Sign In',exact=True).click()
                page.wait_for_url('http://localhost:8080/')
                page.get_by_role('tab').filter(has_text='Additional Studies').click()
                page.get_by_role('combobox').first.click()
                with page.expect_response(lambda r:'/functions/v1/bible-ai' in r.url) as response:
                    page.get_by_role('option').first.click()
                self.assertEqual(response.value.status,200)
                page.get_by_role('button',name='Read Aloud',exact=True).wait_for()
                rows=requests.get(LOCAL+'/rest/v1/ai_daily_usage',headers=self.admin,params={'user_id':'eq.'+other_id},timeout=20).json()
                self.assertEqual(rows[0]['request_count'],1)
                self.assertEqual(self.usage()[0]['request_count'],20)
                page.screenshot(path=str(TMP/'signed-in-success.png'))
                browser.close()
        finally:
            requests.delete(LOCAL+'/auth/v1/admin/users/'+other_id,headers=self.admin,timeout=20)

    def test_09_expanded_passage_shows_error_and_retries_in_portuguese(self):
        from playwright.sync_api import sync_playwright
        email='ai-retry-'+uuid.uuid4().hex+'@example.com'
        created=requests.post(LOCAL + '/auth/v1/admin/users',headers=self.admin,
            json={'email':email,'password':self.password,'email_confirm':True},timeout=20)
        self.assertEqual(created.status_code,200)
        retry_id=created.json()['id']
        updated=requests.patch(LOCAL+'/rest/v1/profiles?id=eq.'+retry_id,headers=self.admin,
            json={'preferred_language':'pt'},timeout=20)
        self.assertLess(updated.status_code,300)
        passage_attempts=[]
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(headless=True)
                context=browser.new_context()
                def respond(route):
                    body=route.request.post_data_json
                    if body['type']=='bible-search':
                        route.fulfill(status=200,content_type='application/json',body=json.dumps({
                            'summary':'Resumo simulado.',
                            'verses':[{'reference':'Psalms 23:1','text':'O SENHOR é meu pastor, nada me faltará.','book':'Psalms','chapter':23,'verse':1,'context':'O cuidado de Deus.'}]
                        }))
                        return
                    passage_attempts.append(body)
                    if len(passage_attempts)==1:
                        route.fulfill(status=500,content_type='application/json',body=json.dumps({'error':'Não foi possível carregar o texto bíblico. Tente novamente.'}))
                        return
                    route.fulfill(status=200,content_type='application/json',body=json.dumps({
                        'reference':'Psalms 23:1-6','book':'Psalms','chapter':23,'originalVerse':1,
                        'verses':[{'verse':1,'text':'O SENHOR é meu pastor, nada me faltará.','isHighlighted':True},
                                  {'verse':2,'text':'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.','isHighlighted':False}]
                    }))
                context.route('**/functions/v1/bible-ai',respond)
                page=context.new_page()
                page.goto('http://localhost:8080/auth',wait_until='domcontentloaded')
                page.get_by_label('Email',exact=True).fill(email)
                page.get_by_label('Password',exact=True).fill(self.password)
                page.get_by_role('button',name='Sign In',exact=True).click()
                page.wait_for_url('http://localhost:8080/')
                page.get_by_role('tab').filter(has_text='Estudos').click()
                search=page.get_by_placeholder('Pesquise tópicos, personagens, temas...')
                search.fill('pastor')
                search.press('Enter')
                page.get_by_text('Psalms 23:1',exact=True).click()
                page.get_by_text('Não foi possível carregar a passagem bíblica. Tente novamente.',exact=True).wait_for()
                page.screenshot(path=str(TMP/'expanded-passage-error.png'))
                page.get_by_role('button',name='Tentar novamente',exact=True).click()
                page.get_by_text('Deitar-me faz em verdes pastos',exact=False).wait_for()
                self.assertEqual(len(passage_attempts),2)
                page.screenshot(path=str(TMP/'expanded-passage-retry-success.png'))
                browser.close()
        finally:
            requests.delete(LOCAL + '/auth/v1/admin/users/'+retry_id,headers=self.admin,timeout=20)

if __name__=='__main__':
    unittest.main()
