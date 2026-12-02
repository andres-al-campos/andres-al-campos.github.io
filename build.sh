#!/bin/bash
# build.sh - Open the portfolio, or check it.
#
#   ./build.sh          Serve the site on 127.0.0.1 (dev/serve.py, port $PORT or 8770)
#                       and open it in the default browser. GitHub Pages serves main as it is.
#   ./build.sh check    Run every check in tests/ (rules a bug once broke).
#   ./build.sh check --drives  The same, plus the drives in tests/drives/ (headless Chrome).

set -e
cd "$(dirname "$0")"
# The pre-commit hook stamps the docs a commit changes (dev/hooks/stamp-docs.mjs).
git config core.hooksPath dev/hooks

case "${1:-open}" in
    open)
        # Served, not opened as a file: from file:// the browser gives the page and its hero frame
        # different origins, so the page can't reach the hero and the cards never learn it has drawn.
        port="${PORT:-8770}"; url="http://127.0.0.1:$port/"
        if ! curl -s -o /dev/null --max-time 1 "$url"; then
            nohup python3 dev/serve.py "$port" >/dev/null 2>&1 &
            for _ in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null --max-time 1 "$url" && break; sleep 0.3; done
            curl -s -o /dev/null --max-time 1 "$url" || { echo "❌ The site server didn't start on port $port. Run python3 dev/serve.py $port to see why, or set PORT to a free port."; exit 1; }
        fi
        if command -v open >/dev/null; then open "$url"
        elif command -v xdg-open >/dev/null; then xdg-open "$url"
        else echo "Serving at $url. Open it in a browser."
        fi
        ;;
    check)
        failed=0
        for t in tests/*.mjs; do node "$t" || failed=1; done
        [ "$failed" = 0 ] || { echo "❌ A check failed. Each message above says what broke and how to fix it."; exit 1; }
        echo "✅ All checks pass."
        case "${2:-}" in
            "") ;;
            --drives)
                for d in tests/drives/*.mjs; do node "$d" || failed=1; done
                [ "$failed" = 0 ] || { echo "❌ A drive failed. Each message above says what broke and how to fix it."; exit 1; }
                echo "✅ All drives pass." ;;
            *) echo "❌ Unknown option '$2'. Use ./build.sh check or ./build.sh check --drives."; exit 1 ;;
        esac
        ;;
    *)
        echo "❌ Unknown option '$1'. Use: ./build.sh (open the site) or ./build.sh check"
        exit 1
        ;;
esac
