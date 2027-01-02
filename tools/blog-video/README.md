# Weekly blog: how to make a post

Wayne wants one new post every week about kickboxing or K1, alternating technique with stretching and mobility: interesting, informative, free value, words plus an animated video in Virtus colours. Publish straight to main.

1. `git fetch origin main` and start from it. Look at blog/index.html so you don't repeat a topic. Pick the topic from the plan below.
2. Research it on the web (two or more sources). Only state facts you checked. Never invent club news, prices, times or quotes from the coaches. Write it fresh, don't copy.
3. Storyboard (technique posts; stretching posts are described at the bottom): copy posts/push-kick.js to posts/NAME.js. 30 to 40 seconds: hook with the move at full speed, 3 to 5 numbered steps, a common mistake, the right way, full speed again, end card. Change the characters with who(skin, hair, kit) so different people appear (women too: 'blonde' and 'pony' hair).
   - The side view suits straight kicks, knees, punches, footwork and blocks. For turning kicks (roundhouse, low kick) plan the poses carefully, and extend engine.js if it needs it. Don't show a move wrongly.
4. Check stills before the full video, and look at them: `node tools/blog-video/render.mjs NAME --still 1,2.5,4,6` -> /tmp/NAME-stills.jpg. Check feet, hands, overlaps, text inside the frame, and that the strike lands on the target.
5. `node tools/blog-video/render.mjs NAME` (about a minute) -> videos/blog/NAME.mp4. `--pics SECONDS [top]` makes images/blog/NAME-poster.jpg and NAME-wide.jpg (pick the moment of impact).
6. Page: copy blog/push-kick/index.html to blog/NAME/index.html. Change title, description, canonical, og: tags, the JSON-LD block, dates, video, poster and words. 400 to 700 words, short sentences, a try-at-home drill, a "did you know", and the link to classes at the end.
7. Add a card at the top of blog/index.html, swap the card in the "New on the blog" section (#latest-blog) of index.html, add the page to sitemap.xml.
8. Check the page at phone and desktop width, commit, push to main, check it is live.

## Topic plan: technique one week, stretching and mobility the next
Wayne asked for this mix (2 Jan 2027), with the same animation style and page layout for both. Look at the Done list: if the last post was technique, this week is stretching/mobility, and the other way round. A topic Wayne asks for goes first.

Done:
- 2 Jan 2027, technique: push kick

Booked:
- 9 Jan 2027, technique: the roundhouse kick (Wayne asked for this one)
- 16 Jan 2027, stretching/mobility: dynamic warm-up stretches before training (leg swings, knee circles, hip openers, walking lunges)

Technique ideas: the jab; what is K1 and how is it different from kickboxing and Muay Thai; the straight knee; the cross (power from the floor up); how to block kicks (the check); your first class, what to expect; stance and footwork; the low kick; hook to the body; how a K1 fight is scored; how to wrap your hands; best beginner combinations; how belts and gradings work (ask Wayne for the club's own system first).

Stretching and mobility ideas: hip mobility for higher kicks; static stretches after training (hamstrings, hip flexors, groin, calves); dynamic or static, which one and when; a 10 minute daily hip routine; shoulders and upper back for punching; ankles and balance; working towards the splits safely; a stretch routine for rest days.

Stretching posts: drills people can do at home with no kit. In the video, one person, each numbered step is one drill, with how long or how many on screen, plus a common mistake (bouncing, rounding the back, holding your breath). Say clearly whether each drill is dynamic (moving, before training) or static (held, after training). Use trusted sources such as the NHS for holds and safety, and say to ease off if it hurts. The engine was built for standing fighters, so floor positions (sitting, kneeling, lunging) need new poses and maybe engine changes: leave time for that and check the stills closely.
