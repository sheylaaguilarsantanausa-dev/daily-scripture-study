"""Portuguese password-recovery UI check with no real email delivery.

Run: python3 -m unittest tests.test_auth_portuguese -v
"""
import unittest

from playwright.sync_api import sync_playwright


class PortugueseAuthTests(unittest.TestCase):
    def test_recovery_request_contains_typed_email_without_sending_email(self):
        email = 'recuperacao@example.com'
        requests = []

        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            context = browser.new_context(viewport={'width': 390, 'height': 844})
            page = context.new_page()

            def intercept_recovery(route):
                requests.append(route.request.post_data_json)
                route.fulfill(status=200, content_type='application/json', body='{}')

            context.route('**/auth/v1/recover**', intercept_recovery)
            page.goto('http://localhost:8080/auth', wait_until='domcontentloaded')
            page.get_by_role('button', name='Português', exact=True).click()
            page.get_by_label('Email', exact=True).fill(email)
            page.get_by_role('button', name='Esqueci minha senha', exact=True).click()
            page.get_by_role('button', name='Enviar link de recuperação', exact=True).click()
            page.get_by_text(
                'Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.',
                exact=True,
            ).wait_for()

            self.assertEqual(len(requests), 1)
            self.assertEqual(requests[0]['email'], email)
            browser.close()


if __name__ == '__main__':
    unittest.main()
