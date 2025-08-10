exports.handler = async function(context, event, callback) {
    console.log('Call Status Webhook received:', JSON.stringify(event, null, 2));
    
    const response = new Twilio.Response();
    response.appendHeader('Content-Type', 'application/xml');
    
    try {
        const from = event.From;
        const callStatus = event.CallStatus;
        const direction = event.Direction;
        
        // Only process inbound calls
        if (direction !== 'inbound') {
            console.log('Ignoring non-inbound call:', direction);
            response.setStatusCode(200);
            response.setBody('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
            return callback(null, response);
        }
        
        // Only process when call is no-answer
        if (callStatus !== 'no-answer') {
            console.log('Ignoring call status:', callStatus);
            response.setStatusCode(200);
            response.setBody('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
            return callback(null, response);
        }
        
        console.log(`Processing inbound no-answer call from ${from}`);
        
        const client = context.getTwilioClient();
        const syncServiceSid = context.SYNC_SERVICE_SID || 'default';
        
        // Save call authentication data
        const callData = {
            from: from,
            callStatus: callStatus,
            direction: direction,
            timestamp: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 3 * 60 * 1000).toISOString() // 3 minutes from now
        };
        
        const docName = `call_auth_${from.replace(/\+/g, '')}`;
        
        try {
            // Try to update existing document
            await client.sync.v1
                .services(syncServiceSid)
                .documents(docName)
                .update({ 
                    data: callData,
                    ttl: 180 // 3 minutes TTL
                });
            console.log('Updated existing call auth document:', docName);
        } catch (error) {
            if (error.status === 404) {
                // Document doesn't exist, create it
                await client.sync.v1
                    .services(syncServiceSid)
                    .documents
                    .create({
                        uniqueName: docName,
                        data: callData,
                        ttl: 180 // 3 minutes TTL
                    });
                console.log('Created new call auth document:', docName);
            } else {
                throw error;
            }
        }
        
        console.log('Call authentication data saved successfully');
        
    } catch (error) {
        console.error('Error processing call status webhook:', error);
    }
    
    // Always return 200 OK for webhooks
    response.setStatusCode(200);
    response.setBody('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
    
    callback(null, response);
};