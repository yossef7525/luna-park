#!/bin/sh
cd "$(dirname "$0")"
{ cat src/a-head.html src/b-core.js src/c-models.js src/c2-icons.js src/g-rides.js src/g-zoo.js src/g-deck.js src/g-hills.js src/g-decor.js src/d-track.js src/e-sim.js src/h-parks.js src/f-ui.js; printf '\n</script>\n</body>\n</html>\n'; } > index.html
wc -c index.html
