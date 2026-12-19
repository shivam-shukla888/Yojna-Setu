import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as d:
    b = d.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w in [1440, 360]:
        p = b.new_page(viewport={'width': w, 'height': 880})
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_default_timeout(4500)
        p.goto(Path('dist/Yojna-Setu.html').resolve().as_uri())

        def check():
            assert not errors, errors
            assert p.evaluate('document.documentElement.scrollWidth') <= w

        def click(sel):
            p.locator(sel).first.click()
            check()
        check()
        for i in range(3):
            click(f'[data-profile="{i}"]')
            click('#profile .primary')
            print(w, i, p.locator('main h2').inner_text(), flush=True)
            assert p.locator('.result').count() > 0
            if i == 0:
                p.locator('#query').fill('PM-KISAN')
                click('.result')
                assert p.locator('.checks li').count() == 9
                assert p.locator('dialog').get_by_text('Bank Passbook').is_visible()
                p.keyboard.press('Escape')
                click('[data-action=edit]')
                p.locator('[name=income]').fill('3 lakh')
                click('#profile .primary')
                click('[data-tab=no]')
                p.locator('#query').fill('PM-KISAN')
                click('.result')
                assert 'Annual income' in p.locator('li.bad').first.inner_text()
                click('.close')
            click('[data-action=reset]')
        p.locator('#language').select_option('1')
        click('[data-action=ask]')
        assert 'उम्र' in p.locator('.bubble').inner_text()
        for v in ['28', 'FARMER', 'Uttar Pradesh', '1.5 lakh', 'FEMALE', 'OBC', 'Unspecified', 'No']:
            if p.locator('#profile input').count():
                p.locator('#profile input').fill(v)
            else:
                p.locator('#profile select').select_option(label=v)
            click('#profile .primary')
        assert p.locator('[name=income]').input_value() == '150000'
        click('#profile .primary')
        click('[data-tab=no]')
        click('[data-action=next]')
        click('[data-action=prev]')
        click('#about')
        click('.close')
        print('PASS', w, flush=True)
        p.close()
    b.close()
