const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export one shared instance across the application
module.exports = new ParcelEventEmitter();
