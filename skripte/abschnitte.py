import re
t=open('tools/schnelltest.py').read(); q=t[:t.index('asyncio.run(main())')].replace('from playwright.async_api import async_playwright','').replace('__file__',"'tools/schnelltest.py'")
g={}; exec(compile(q,'s','exec'),g); print(' '.join(g['ABSCHNITTE']))
