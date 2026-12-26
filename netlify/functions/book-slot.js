const { connectLambda, getStore } = require('@netlify/blobs');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let date, slot;
  try {
    ({ date, slot } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Invalid JSON' }) };
  }
  if (!date || !slot) {
    return { statusCode: 400, body: JSON.stringify({ ok: false, error: 'Missing date/slot' }) };
  }

  try {
    connectLambda(event);
    const store = getStore('bookings');
    const { modified } = await store.set(
      date + '_' + slot,
      JSON.stringify({ bookedAt: new Date().toISOString() }),
      { onlyIfNew: true }
    );
    if (!modified) {
      return { statusCode: 409, body: JSON.stringify({ ok: false, error: 'already_booked' }) };
    }
    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: JSON.stringify({ ok: false, error: 'Storage error' }) };
  }
};

