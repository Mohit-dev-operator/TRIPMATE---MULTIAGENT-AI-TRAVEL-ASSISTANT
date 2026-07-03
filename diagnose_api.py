import json
import urllib.request
import urllib.error

print('HEALTH')
try:
    req = urllib.request.Request('http://127.0.0.1:8000/health', method='GET')
    with urllib.request.urlopen(req, timeout=20) as resp:
        print(resp.status)
        print(resp.read().decode())
except Exception as e:
    print('HEALTH ERROR', repr(e))

print('\nTRAVEL')
body = json.dumps({'message': 'Plan a 3-day trip to Tokyo with a $1200 budget', 'thread_id': None}).encode('utf-8')
req = urllib.request.Request('http://127.0.0.1:8000/api/travel', data=body, headers={'Content-Type':'application/json'}, method='POST')
try:
    with urllib.request.urlopen(req, timeout=60) as resp:
        print(resp.status)
        print(resp.read().decode())
except urllib.error.HTTPError as e:
    print('HTTP ERROR', e.code)
    print(e.read().decode())
except Exception as e:
    print('ERROR', repr(e))
