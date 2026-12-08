const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} | ${trackingId} -> ${destinationCity} (${email})`);

    // Simulate an asynchronous 2-second SMS notification without blocking the HTTP response
    setTimeout(() => {
      try {
        console.log(`[NOTIFY] done ${new Date().toISOString()} | SMS sent for ${trackingId}`);
      } catch (innerErr) {
        console.error('[NOTIFY] error during delayed notification:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] listener error:', err.message);
  }
});
