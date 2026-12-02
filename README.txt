DQN CartPole - static website (HTML + CSS + JS, no build step)

Files:
  index.html   page structure (VS Code layout)
  style.css    VS Code dark theme
  content.js   ALL the text: aim, theory, code, output  <- edit this
  script.js    tabs, syntax colouring, copy button

Local test (from this folder, PowerShell or any terminal):
  python -m http.server 8000      then open http://localhost:8000
(or simply double-click index.html)

Render: New > Static Site, Build Command empty, Publish Directory "."
