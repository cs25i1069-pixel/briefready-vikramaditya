from pathlib import Path
Path('index.html').write_text(Path('shell.html').read_text().replace('/*ENGINE*/',Path('engine.js').read_text()).replace('/*APP*/',Path('app.js').read_text()))
