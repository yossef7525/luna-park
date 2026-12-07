# 🎡 Luna Park King

A free 3D theme park builder that runs in your browser. Lay paths, build rides and food stalls, design roller coasters with loops, and keep thousands of guests happy. The game is in English and Hebrew.

### ▶️ [Play now in English](https://yossef7525.github.io/luna-park/en/) · [לשחק בעברית](https://yossef7525.github.io/luna-park/)

No download needed. It runs on PC and on phones.

![A 3D theme park with mountains, a lake, roller coasters and a Ferris wheel](docs/og-en.jpg)

**What's in the game**

- **Three ways to play:** a scenario (reach 400 guests and a 650 park rating in time), a sandbox with unlimited money, or six ready-made parks to explore and change.
- **About 60 rides,** from carousels and teacups to drop towers, water rides, a cable car and a zoo. More rides unlock as your park earns money.
- **Roller coasters:** build your own track piece by piece (drops, turns, loops, chain lifts, brakes) or pick a ready-made design.
- **Living guests:** every guest has money, hunger, thirst, energy and a taste for thrills. They queue in line, buy food, get rained on, sometimes feel sick, and tell you what they think.
- **Running a park:** queue lines, cleaners, mechanics who inspect rides, security guards, entertainers, ticket prices, an entry fee, a bank loan and marketing campaigns.
- **Building:** paths in seven materials, bridges and tunnels, hills, ponds, scenery, and land to buy around your park.
- Your park saves in the browser, so you can continue next time.

Made with plain JavaScript and [three.js](https://threejs.org/). The Hebrew documentation follows below.

---

<div dir="rtl">

# 🎡 מלך הלונה פארק

משחק דפדפן בתלת־ממד שבו בונים פארק שעשועים משלכם: סוללים שבילים, מקימים מתקנים ודוכנים, מתכננים רכבות הרים ומשמחים אלפי מבקרים.

### ▶️ [לשחק עכשיו בדפדפן](https://yossef7525.github.io/luna-park/) · [Play in English](https://yossef7525.github.io/luna-park/en/)

אין צורך בהתקנה. המשחק רץ במחשב ובטלפון.

![מבט על פארק עם גלגל ענק, מתקנים, דוכנים ורכבת הרים](docs/screenshots/park.jpg)

## צילומי מסך

| גשר מעל השביל הראשי | מנהרה מתחת לשביל |
|:---:|:---:|
| ![מבקרים חוצים גשר עץ בגובה 4 מ׳ מעל שביל](docs/screenshots/bridge.jpg) | ![מבט מתחת לאדמה: מבקרים הולכים במנהרה מתחת לשביל](docs/screenshots/tunnel.jpg) |
| **בונים גשר חלק אחרי חלק** | **מסך הפתיחה** |
| ![חלון בניית הגשר עם כפתורי למעלה, ישר, למטה ופנייה](docs/screenshots/builder.jpg) | ![מסך הפתיחה של המשחק](docs/screenshots/title.jpg) |

## מה יש במשחק

- **שני מצבי משחק:** תרחיש "הפארק הראשון" (להגיע ל־400 מבקרים ולדירוג 650), או בנייה חופשית עם כסף ללא הגבלה.
- **כמעט 60 מתקנים:** גלגל ענק, קרוסלה, ספלים מסתובבים, מגדל הנפילה, הספינה המתהפכת, רכבל עם תחנת הר, מתקני מים ועוד.
- **מתקנים שנפתחים עם הכסף:** בתרחיש מתחילים עם מתקנים פשוטים, ועוד מתקנים נפתחים בכל פעם שהפארק מגיע לסכום הכנסות חדש. מצב בנייה חופשית והפארקים המוכנים פתוחים מההתחלה.
- **קונים עוד שטח:** הפארק מתחיל בגודלו המלא, 160×160 מ׳. מסביב, משמאל, מימין ומאחור, יש שטח למכירה. בלשונית **קרקע ← קניית שטח** קונים חלקה של 32×32 מ׳ שצמודה לשטח שלכם, והגדר זזה בהתאם.
- **כניסה ויציאה:** לכל מתקן ולכל רכבת הרים יש שער כניסה עם שם המתקן, ולידו, כשיש מקום, שער יציאה ירוק. כשהיציאה מחוברת לשביל, הרוכבים יוצאים דרכה.
- **שבעה סוגי ריצוף:** אבן משתלבת, לבנים אדומות, אספלט, אבני מרצפת, חצץ, דק עץ ואריחים צבעוניים. גוררים על שביל קיים כדי להחליף לו ריצוף.
- **קולות הפארק:** המולת מבקרים שמתחזקת כשמתקרבים לקהל, צעקות במתקני ריגושים וברכבות הרים, צחוק במתקני ילדים ומחיאות כפיים בסוף נסיעה. כל הצלילים נוצרים בדפדפן, והכפתור של הרמקול משתיק אותם.
- **רכבות הרים:** בונים מסילה בעצמכם (ירידות, פניות ולולאות) או בוחרים דגם מוכן.
- **שבילי תור:** בלשונית השבילים בוחרים **שביל תור** וגוררים אותו מהשער של מתקן אל השביל. המבקרים עומדים בו בשורה ומתקדמים כשהמתקן מעמיס, וככל שהתור ארוך יותר נכנסים אליו יותר ממתינים. בלי שביל תור מחכים רק 10 מבקרים ליד השער.
- **דוכנים ושירותים:** פלאפל, פיצה, גלידה, שתייה, בלונים, שירותים, מודיעין, עזרה ראשונה למי שמרגיש סחרחורת, כספומט למי שנגמר לו הכסף, ועגלת מטריות לימי גשם.
- **גן חיות, בריכות נוי, עצים, פרחים ומזרקות.**
- **צוות:** מנקים אוספים לכלוך ומתקנים מה שנשבר. מכונאים מתקנים תקלות ובודקים כל מתקן בקביעות, ואת תדירות הבדיקה בוחרים בחלון המתקן. מאבטחים מונעים השחתה, ובדרנים משמחים את המבקרים ועוזרים להם לחכות בתור.
- **מבקרים חיים:** כל מבקר בוחר לאן ללכת, עומד בתור, קונה אוכל ומדרג את הפארק. אחרי מתקן עוצמתי מבקר עלול לא להרגיש טוב וללכלך את השביל, ומבקר כועס בלי מאבטח בסביבה עלול לשבור ספסל, פח או פנס.
- **מזג אוויר:** מדי פעם מתעננים ויורד גשם. מבקרים בלי מטרייה נרטבים, פחות שמחים ועוזבים מוקדם, ומגיעים פחות מבקרים חדשים.
- **הלוואה ופרסום:** בחלון **הפארק** אפשר לקחת הלוואה מהבנק (עד 50,000 ₪, בריבית של 1% לחודש) ולהחזיר אותה, ולהריץ קמפיינים של מודעות בעיתון, פרסומת ברדיו או כרטיסי כניסה חינם.

## 🌉 גשרים ומנהרות

אפשר לבנות דרכים בכמה קומות, והמבקרים הולכים גם מעל השבילים וגם מתחתם.

1. בוחרים **שבילים ← גשר** (או **מנהרה**).
2. לוחצים על קצה של שביל.
3. בונים חלק אחרי חלק: **למעלה / ישר / למטה**, ומסובבים עם **ימינה / שמאלה**.
4. **מחק אחרון** (או <kbd>Backspace</kbd>) מבטל חלק, ו**סיום** (או <kbd>Esc</kbd>) יוצא מהבנייה.

כמה כללים:

- כדי לעבור מעל שביל, הגשר צריך להיות בגובה 4 מ׳ (שתי עליות).
- מנהרה עוברת מתחת לשבילים, למתקנים ולרכבות הרים כבר בעומק 2 מ׳.
- הכפתור **מתחת לאדמה** בסרגל העליון הופך את הדשא לשקוף, כדי לראות את המנהרות.
- שביל שנבנה על מים הופך לשביל עץ.

## מקשים

| פעולה | מקש |
|---|---|
| הזזת המבט | גרירה בכפתור הימני, או <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> |
| זום | גלגלת העכבר |
| סיבוב המבט | <kbd>Q</kbd> <kbd>E</kbd> |
| סיבוב מבנה לפני הצבה | <kbd>R</kbd> |
| השהיה | <kbd>רווח</kbd> |
| ביטול | <kbd>Esc</kbd> או לחיצה ימנית |

המשחק נשמר בדפדפן שלכם, ואפשר להמשיך מאותה נקודה בפעם הבאה.

## פיתוח

המשחק כתוב ב־JavaScript רגיל עם [Three.js](https://threejs.org/), בלי שלב התקנה. הקוד נמצא בתיקייה `src`, והסקריפט `build.sh` מחבר את כל הקבצים לשני דפים: `index.html` בעברית ו־`en/index.html` באנגלית. כל טקסט שהשחקן רואה כתוב בקוד כ־`_t('עברית','English')`.

כדי להריץ במחשב, מתוך תיקיית הפרויקט:

```sh
sh build.sh
python -m http.server 8765
```

ואז לפתוח בדפדפן את `http://localhost:8765`.

| קובץ | תפקיד |
|---|---|
| `src/a-head.html` | מבנה הדף והעיצוב, והטקסט הקבוע באנגלית (`data-en`) |
| `src/seo-he.html`, `src/seo-en.html` | הכותרת, התיאור ותמונת השיתוף של כל שפה, למנועי חיפוש ולרשתות |
| `src/b-core.js` | המפה, המצלמה, הקרקע והקומות |
| `src/c-models.js`, `src/g-rides*.js`, `src/g-cable.js`, `src/g-zoo.js` | מודלים של מתקנים, דוכנים ובעלי חיים |
| `src/g-land.js` | שטח לקנייה ומתקנים שנפתחים עם הכסף |
| `src/g-weather.js` | מזג האוויר: עננים, גשם ותאורה |
| `src/g-sound.js` | קולות הקהל, המתקנים והגשם |
| `src/c2-icons.js` | אייקונים |
| `src/g-deck.js` | ציור בריכות, גשרים, מנהרות ושבילי עץ |
| `src/d-track.js` | רכבות הרים |
| `src/e-sim.js` | הסימולציה: מבקרים, תורים, צוות, כסף, הלוואה ופרסום, חוקי בנייה ושמירה |
| `src/f-ui.js` | ממשק המשתמש |

### עדכון האתר

האתר מוגש דרך GitHub Pages ישירות מהענף `main`. אחרי שינוי בקוד בונים מחדש את `index.html` ואת `en/index.html` ודוחפים:

```sh
sh build.sh
git add -A
git commit -m "תיאור השינוי"
git push
```

האתר מתעדכן תוך דקה בערך.

</div>
