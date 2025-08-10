exports.handler = async function(context, event, callback) {
    const response = new Twilio.Response();
    response.appendHeader('Content-Type', 'application/json; charset=utf-8');
    response.appendHeader('Access-Control-Allow-Origin', '*');
    response.appendHeader('Access-Control-Allow-Methods', 'OPTIONS, POST');
    response.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight OPTIONS request
    if (event.httpMethod === 'OPTIONS') {
        response.setStatusCode(200);
        response.setBody(JSON.stringify({}));
        return callback(null, response);
    }
    
    const { lastName, firstName, email, phone, password } = event;
    
    if (!lastName || !firstName || !email || !phone || !password) {
        response.setStatusCode(400);
        response.setBody(JSON.stringify({ success: false, message: '必須項目が入力されていません' }));
        return callback(null, response);
    }
    
    try {
        const client = context.getTwilioClient();
        const syncServiceSid = context.SYNC_SERVICE_SID || 'default';
        
        // Check if user already exists
        let userExists = false;
        try {
            await client.sync.v1
                .services(syncServiceSid)
                .documents(`user_${email}`)
                .fetch();
            userExists = true;
        } catch (error) {
            // User doesn't exist, which is good
        }
        
        if (userExists) {
            response.setStatusCode(409);
            response.setBody(JSON.stringify({ success: false, message: 'このメールアドレスは既に登録されています' }));
            return callback(null, response);
        }
        
        const userData = {
            lastName,
            firstName,
            email,
            phone,
            password,
            createdAt: new Date().toISOString(),
            verified: false
        };
        
        // Create user document
        await client.sync.v1
            .services(syncServiceSid)
            .documents
            .create({
                uniqueName: `user_${email}`,
                data: userData
            });
        
        // Send SMS verification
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
            message: 'SMSを送信しました',
            status: verification.status 
        }));
        
    } catch (error) {
        console.error('Registration error:', error);
        response.setStatusCode(500);
        response.setBody(JSON.stringify({ success: false, message: 'システムエラーが発生しました' }));
    }
    
    return callback(null, response);
};