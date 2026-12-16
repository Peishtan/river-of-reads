"""Read-only live checks for public demo access. Run from the project root."""
import json
import unittest
import urllib.parse
import urllib.request
from pathlib import Path

DEMO_OWNER = '929036ef-bf68-47c3-8a96-0ed8381a6104'
ENV = dict(line.split('=', 1) for line in Path('.env').read_text().splitlines() if '=' in line and not line.startswith('#'))
ENV = {k: v.strip().strip('"').strip("'") for k, v in ENV.items()}

def read(table, filters):
    url = ENV['VITE_SUPABASE_URL'] + '/rest/v1/' + table + '?' + urllib.parse.urlencode(filters)
    request = urllib.request.Request(url, headers={'apikey': ENV['VITE_SUPABASE_PUBLISHABLE_KEY']})
    with urllib.request.urlopen(request) as response:
        return json.load(response)

class PublicDemoAccess(unittest.TestCase):
    def test_public_books_are_only_demo_books(self):
        rows = read('books', {'select': 'user_id', 'limit': '1000'})
        self.assertGreater(len(rows), 0)
        self.assertTrue(all(row['user_id'] in (DEMO_OWNER, None) for row in rows))

    def test_public_recommendations_are_only_demo_recommendations(self):
        rows = read('tributaries', {'select': 'user_id', 'dismissed': 'eq.false', 'limit': '1000'})
        self.assertGreater(len(rows), 0)
        self.assertTrue(all(row['user_id'] in (DEMO_OWNER, None) for row in rows))

    def test_direct_requests_cannot_read_other_readers(self):
        for table in ('books', 'tributaries'):
            with self.subTest(table=table):
                self.assertEqual(read(table, {'select': 'id', 'user_id': 'neq.' + DEMO_OWNER}), [])

if __name__ == '__main__':
    unittest.main()
