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
    
    const { phone, code } = event;
    
    if (!phone || !code) {
        response.setStatusCode(400);
        response.setBody(JSON.stringify({ success: false, message: '電話番号と認証コードが必要です' }));
        return callback(null, response);
    }
    
    try {
        const client = context.getTwilioClient();
        
        const verificationCheck = await client.verify.v2
            .services(context.VERIFY_SERVICE_SID)
            .verificationChecks
            .create({
                to: phone,
                code: code
            });
        
        if (verificationCheck.status === 'approved') {
            const syncServiceSid = context.SYNC_SERVICE_SID || 'default';
            
            const syncDocuments = await client.sync.v1
                .services(syncServiceSid)
                .documents
                .list({ limit: 100 });
            
            for (const doc of syncDocuments) {
                try {
                    const userData = await client.sync.v1
                        .services(syncServiceSid)
                        .documents(doc.sid)
                        .fetch();
                    
                    if (userData.data && userData.data.phone === phone) {
                        const updatedData = {
                            ...userData.data,
                            verified: true,
                            verifiedAt: new Date().toISOString()
                        };
                        
                        await client.sync.v1
                            .services(syncServiceSid)
                            .documents(doc.sid)
                            .update({ data: updatedData });
                        
                        break;
                    }
                } catch (err) {
                    console.error('Error updating user verification status:', err);
                }
            }
            
            response.setStatusCode(200);
            response.setBody(JSON.stringify({ 
                success: true, 
                message: '認証が完了しました' 
            }));
        } else {
            response.setStatusCode(400);
            response.setBody(JSON.stringify({ 
                success: false, 
                message: '認証コードが正しくありません' 
            }));
        }
        
    } catch (error) {
        console.error('Verification error:', error);
        response.setStatusCode(500);
        response.setBody(JSON.stringify({ success: false, message: 'システムエラーが発生しました' }));
    }
    
    return callback(null, response);
};