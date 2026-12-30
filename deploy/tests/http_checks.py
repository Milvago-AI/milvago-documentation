"""Exercise the real container through an isolated loopback namespace."""
import gzip
import http.client
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

calls = []
backend_status = 200


class Analytics(BaseHTTPRequestHandler):
    def do_GET(self):
        calls.append((self.command, self.path, dict(self.headers), b''))
        self.send_response(backend_status)
        self.send_header('Content-Type', 'application/javascript')
        self.send_header('Cache-Control', 'private')
        self.end_headers()
        self.wfile.write(b'/* synthetic analytics */')

    def do_POST(self):
        body = self.rfile.read(int(self.headers['Content-Length']))
        calls.append((self.command, self.path, dict(self.headers), body))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"ok":true}')

    def log_message(self, *_args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 3000), Analytics)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
checks = []


def request(path, method='GET', body=None, headers=None):
    connection = http.client.HTTPConnection('127.0.0.1', 8080, timeout=5)
    connection.request(method, path, body=body, headers=headers or {})
    response = connection.getresponse()
    data = response.read()
    result = response.status, dict(response.getheaders()), data
    connection.close()
    return result


def check(name, condition):
    assert condition, name
    checks.append(name)


for _ in range(50):
    try:
        request('/')
        break
    except (ConnectionError, OSError):
        time.sleep(0.1)
else:
    raise AssertionError('HTTP server did not start')

for locale in ['', 'fr/', 'es/', 'pt-BR/']:
    status, headers, body = request('/' + locale + 'docs/')
    check('locale ' + (locale or 'en'), status == 200 and b'fixture-documentation' in body)

for path in ['/', '/does-not-exist', '/s/dashboard']:
    status, headers, body = request(path)
    check('headers ' + path, headers.get('X-Content-Type-Options') == 'nosniff'
          and headers.get('X-Frame-Options') == 'SAMEORIGIN'
          and headers.get('Referrer-Policy') == 'strict-origin-when-cross-origin')

status, headers, body = request('/does-not-exist')
check('custom 404', status == 404 and b'fixture-not-found' in body)
check('missing page revalidated', headers.get('Cache-Control') == 'no-cache')
for path in ['/', '/docs/', '/fr/docs/']:
    status, headers, body = request(path)
    check('page revalidated ' + path, status == 200 and headers.get('Cache-Control') == 'no-cache')
status, headers, body = request('/', headers={'If-None-Match': request('/')[1]['ETag']})
check('unchanged page answers 304', status == 304 and headers.get('Cache-Control') == 'no-cache')
status, headers, body = request('/assets/main.0123abcd.js')
check('hashed asset cached', status == 200
      and headers.get('Cache-Control') == 'public, max-age=31536000, immutable'
      and headers.get('X-Content-Type-Options') == 'nosniff')
status, headers, body = request('/assets/missing.js')
check('missing asset not cached', status == 404 and headers.get('Cache-Control') == 'no-cache')
status, headers, body = request('/docs')
check('relative directory redirect', status == 301 and headers['Location'] == '/docs/')
status, headers, body = request('/docs/', method='HEAD')
check('HEAD', status == 200 and not body and int(headers['Content-Length']) > 0)
status, headers, body = request('/docs/', headers={'Accept-Encoding': 'gzip'})
check('gzip', status == 200 and headers.get('Content-Encoding') == 'gzip'
      and b'fixture-documentation' in gzip.decompress(body))
status, headers, body = request('/docs/', method='POST', body=b'fixture')
check('static POST rejected', status == 405)

for path in ['/../etc/passwd', '/%2e%2e/etc/passwd', '/%00', '/outside-link', '/empty/']:
    status, headers, body = request(path)
    check('filesystem boundary ' + path, status in [400, 403, 404] and b'root:' not in body)

for path, method in [('/s/dashboard', 'GET'), ('/s/api/send', 'GET'),
                     ('/s/script.js/extra', 'GET'), ('/s/script.js', 'POST')]:
    previous = len(calls)
    status, headers, body = request(path, method=method)
    check('analytics allowlist ' + method + ' ' + path, status == 404 and len(calls) == previous)

status, headers, body = request('/s/script.js?fixture=1', headers={
    'X-Forwarded-For': '198.51.100.42', 'X-Forwarded-Proto': 'https'})
check('tracker forwarded', status == 200 and calls[-1][1] == '/script.js?fixture=1'
      and calls[-1][2]['X-Forwarded-For'] == '198.51.100.42'
      and calls[-1][2]['X-Forwarded-Proto'] == 'https')
check('tracker success cache', headers.get('Cache-Control') == 'public, max-age=3600')
status, headers, body = request('/s/api/send', 'POST', b'{"fixture":true}',
                              {'Content-Type': 'application/json'})
check('analytics POST', status == 200 and calls[-1][1] == '/api/send'
      and calls[-1][3] == b'{"fixture":true}')
previous = len(calls)
status, headers, body = request('/s/api/send', 'POST', b'x' * 8193)
check('analytics body limit', status == 204 and headers.get('Cache-Control') == 'no-store'
      and len(calls) == previous)
backend_status = 500
status, headers, body = request('/s/script.js')
check('tracker error not cached', status == 500 and headers.get('Cache-Control') == 'no-store')
server.shutdown()
server.server_close()
thread.join(timeout=5)
status, headers, body = request('/s/script.js')
check('backend unavailable', status == 204 and headers.get('Cache-Control') == 'no-store')
status, headers, body = request('/docs/')
check('docs survive analytics failure', status == 200)
print(json.dumps({'passed': len(checks), 'checks': checks}))
