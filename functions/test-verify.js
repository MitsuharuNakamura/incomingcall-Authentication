exports.handler = async function(context, event, callback) {
    const response = new Twilio.Response();
    response.appendHeader('Content-Type', 'application/json; charset=utf-8');
    response.appendHeader('Access-Control-Allow-Origin', '*');
    response.appendHeader('Access-Control-Allow-Methods', 'OPTIONS, POST');
    response.appendHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    const { email } = event;
    
    if (!email) {
        response.setStatusCode(400);
        response.setBody(JSON.stringify({ success: false, message: 'メールアドレスが必要です' }));
        return callback(null, response);
    }
    
    try {
        const client = context.getTwilioClient();
        const syncServiceSid = context.SYNC_SERVICE_SID || 'default';
        
        const userDoc = await client.sync.v1
            .services(syncServiceSid)
            .documents(`user_${email}`)
            .fetch();
        
        const updatedData = {
            ...userDoc.data,
            verified: true,
            verifiedAt: new Date().toISOString()
        };
        
        await client.sync.v1
            .services(syncServiceSid)
            .documents(`user_${email}`)
            .update({ data: updatedData });
        
        response.setStatusCode(200);
        response.setBody(JSON.stringify({ 
            success: true, 
            message: 'ユーザーを認証済みに更新しました' 
        }));
        
    } catch (error) {
        console.error('Test verify error:', error);
        response.setStatusCode(500);
        response.setBody(JSON.stringify({ success: false, message: 'システムエラーが発生しました' }));
    }
    
    return callback(null, response);
};