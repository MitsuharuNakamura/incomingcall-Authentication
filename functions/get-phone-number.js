exports.handler = function(context, event, callback) {
    const twiml = new Twilio.Response();
    
    // Set CORS headers
    twiml.appendHeader('Access-Control-Allow-Origin', '*');
    twiml.appendHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    twiml.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
    twiml.appendHeader('Content-Type', 'application/json');
    
    // Handle OPTIONS preflight
    if (event.httpMethod === 'OPTIONS') {
        twiml.setStatusCode(200);
        return callback(null, twiml);
    }
    
    const phoneNumber = context.TWILIO_PHONE_NUMBER || '+815017206697';
    
    const response = {
        success: true,
        phoneNumber: phoneNumber
    };
    
    twiml.setStatusCode(200);
    twiml.setBody(JSON.stringify(response));
    
    callback(null, twiml);
};