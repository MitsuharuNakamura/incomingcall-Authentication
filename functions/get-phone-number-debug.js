exports.handler = function(context, event, callback) {
    console.log('Debug: Function called');
    console.log('Debug: context.TWILIO_PHONE_NUMBER =', context.TWILIO_PHONE_NUMBER);
    console.log('Debug: event =', JSON.stringify(event));
    
    const response = new Twilio.Response();
    response.appendHeader('Content-Type', 'application/json; charset=utf-8');
    response.appendHeader('Access-Control-Allow-Origin', '*');
    response.appendHeader('Access-Control-Allow-Methods', 'OPTIONS, GET');
    response.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight OPTIONS request
    if (event.httpMethod === 'OPTIONS') {
        console.log('Debug: Handling OPTIONS request');
        response.setStatusCode(200);
        response.setBody('');
        return callback(null, response);
    }
    
    const phoneNumber = context.TWILIO_PHONE_NUMBER || '+815017206697';
    console.log('Debug: phoneNumber =', phoneNumber);
    
    const responseBody = { 
        success: true,
        phoneNumber: phoneNumber,
        debug: {
            timestamp: new Date().toISOString(),
            method: event.httpMethod || 'unknown'
        }
    };
    
    console.log('Debug: responseBody =', JSON.stringify(responseBody));
    
    response.setStatusCode(200);
    response.setBody(responseBody);
    
    return callback(null, response);
};