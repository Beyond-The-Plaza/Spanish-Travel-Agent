const { json, unavailable, authenticatedUser, ownedProducts } = require('./_course');

exports.handler = async (event) => {
  try {
    const user = await authenticatedUser(event);
    if (!user) return json(401, { error: 'Sign in required.' });
    // `products` says what's unlocked (book1 / full-course); `paid` = owns anything.
    const products = await ownedProducts(user.id);
    return json(200, { paid: products.length > 0, products, user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error('[access-status]', error);
    if (error.code === 'BACKEND_UNAVAILABLE') return unavailable();
    return json(500, { error: 'Unable to check access.' });
  }
};
