exports.handler = async function(context, event, callback) {
    const response = new Twilio.Response();
    response.appendHeader('Content-Type', 'application/json; charset=utf-8');
    response.appendHeader('Access-Control-Allow-Origin', '*');
    response.appendHeader('Access-Control-Allow-Methods', 'OPTIONS, POST');
    response.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight OPTIONS request
    if (event.httpMethod === 'OPTIONS') {
        response.setStatusCode(200);
        response.setBody('');
        return callback(null, response);
    }
    
    const { phone } = event;
    
    if (!phone) {
        response.setStatusCode(400);
        response.setBody(JSON.stringify({ success: false, message: '電話番号が必要です' }));
        return callback(null, response);
    }
    
    try {
        const client = context.getTwilioClient();
        
        const verification = await client.verify.v2
            .services(context.VERIFY_SERVICE_SID)
            .verifications
            .create({
                to: phone,
                channel: 'sms'
            });
        
        response.setStatusCode(200);
        response.setBody(JSON.stringify({ 
            success: true, 
            message: '認証コードを再送信しました',
            status: verification.status 
        }));
        
    } catch (error) {
        console.error('Resend OTP error:', error);
        response.setStatusCode(500);
        response.setBody(JSON.stringify({ success: false, message: 'システムエラーが発生しました' }));
    }
    
    return callback(null, response);
};