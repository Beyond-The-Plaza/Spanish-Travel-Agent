const { json, unavailable, authenticatedUser, ownedProducts, unlocksBook, supabase } = require('./_course');

/* Each protected lesson and the book it belongs to (1 = M1–M6, 2 = M7–M11, 3 = M12–M16).
   Book 1 lessons open for Book 1 or full-course buyers; later books for the full course only. */
const LESSON_BOOKS = {
  'm2-going-places': 1, 'm3-what-where-why': 1, 'm4-day-in-life': 1, 'm5-first-conversations': 1, 'm6-verb-mastery': 1,
  'm8-para-vs-por': 2,
  'm12-subjunctive': 3, 'm16-poetry-song-culture': 3
};

exports.handler = async (event) => {
  try {
    const user = await authenticatedUser(event);
    const slug = event.queryStringParameters?.slug;
    if (!user) return json(401, { error: 'Sign in required.' });
    if (!Object.hasOwn(LESSON_BOOKS, slug)) return json(404, { error: 'Lesson not found.' });
    if (!unlocksBook(await ownedProducts(user.id), LESSON_BOOKS[slug])) return json(403, { error: 'Paid course access required.' });
    const response = await supabase(`/storage/v1/object/course-modules/${encodeURIComponent(slug)}.html`);
    // Supabase Storage answers 400/404 for a missing object; anything else is an outage.
    if ([400, 404].includes(response.status)) return json(404, { error: 'This lesson has not been published yet.' });
    if (!response.ok) return unavailable();
    return { statusCode: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' }, body: await response.text() };
  } catch (error) {
    console.error('[course-lesson]', error);
    if (error.code === 'BACKEND_UNAVAILABLE') return unavailable();
    return json(500, { error: 'Unable to load lesson.' });
  }
};
