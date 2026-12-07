#!/bin/sh
# usage: sh build.sh [output.html]   (default index.html; use dev-*.html for scratch test builds)
cd "$(dirname "$0")"
OUT=${1:-index.html}
{ cat src/a-head.html src/b-core.js src/c-models.js src/c2-icons.js src/g-rides.js src/g-rides2.js src/g-rides3.js src/g-cable.js src/g-zoo.js src/g-deck.js src/g-hills.js src/g-decor.js src/g-land.js src/d-track.js src/e-sim.js src/h-parks.js src/g-weather.js src/g-sound.js src/f-ui.js; printf '\n</script>\n</body>\n</html>\n'; } > "$OUT"
wc -c "$OUT"
