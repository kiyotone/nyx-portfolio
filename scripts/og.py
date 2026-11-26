"""Render scripts/og.html to public/og.png at 1200x630 with headless Chrome (Playwright)."""
import asyncio, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])  # pass executable_path=... if Playwright has no bundled browser
        # the window shows public/armory/poster-night.svg; re-render that first if the scene changed
        pg = await b.new_page(viewport={"width": 1200, "height": 630})
        await pg.goto((ROOT / "og.html").as_uri())
        await pg.evaluate("document.fonts.ready")
        await pg.screenshot(path=str(ROOT.parent / "public" / "og.png"))
        await b.close()
asyncio.run(main())
