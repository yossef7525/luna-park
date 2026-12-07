#!/bin/sh
# usage: sh build.sh            builds index.html (Hebrew) and en/index.html (English)
#        sh build.sh dev-x.html  builds one scratch test page (Hebrew; add ?lang=en to the URL for English)
cd "$(dirname "$0")"
JS="src/b-core.js src/c-models.js src/c2-icons.js src/g-rides.js src/g-rides2.js src/g-rides3.js src/g-cable.js src/g-zoo.js src/g-deck.js src/g-hills.js src/g-decor.js src/g-land.js src/d-track.js src/e-sim.js src/h-parks.js src/g-weather.js src/g-sound.js src/f-ui.js"
page(){ # language, direction, head tags for search and sharing, output file
 { sed -e "s/%%LANG%%/$1/;s/%%DIR%%/$2/" -e "/%%SEO%%/{r $3" -e "d}" src/a-head.html; cat $JS; printf '\n</script>\n</body>\n</html>\n'; } > "$4"
 wc -c "$4"; }
if [ -n "$1" ]; then page he rtl src/seo-he.html "$1"
else page he rtl src/seo-he.html index.html; mkdir -p en; page en ltr src/seo-en.html en/index.html; fi
