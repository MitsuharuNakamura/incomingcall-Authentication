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
    
    const { email, password } = event;
    
    if (!email || !password) {
        response.setStatusCode(400);
        response.setBody(JSON.stringify({ success: false, message: 'メールアドレスとパスワードが必要です' }));
        return callback(null, response);
    }
    
    try {
        const client = context.getTwilioClient();
        const syncServiceSid = context.SYNC_SERVICE_SID || 'default';
        
        let userData = null;
        
        try {
            const userDoc = await client.sync.v1
                .services(syncServiceSid)
                .documents(`user_${email}`)
                .fetch();
            userData = userDoc.data;
            console.log('User data found:', JSON.stringify(userData, null, 2));
        } catch (error) {
            if (error.status === 404) {
                response.setStatusCode(401);
                response.setBody(JSON.stringify({ success: false, message: 'メールアドレスまたはパスワードが正しくありません' }));
                return callback(null, response);
            }
            throw error;
        }
        
        if (userData.password !== password) {
            response.setStatusCode(401);
            response.setBody(JSON.stringify({ success: false, message: 'メールアドレスまたはパスワードが正しくありません' }));
            return callback(null, response);
        }
        
        if (!userData.verified) {
            response.setStatusCode(403);
            response.setBody(JSON.stringify({ success: false, message: 'アカウントの認証が完了していません' }));
            return callback(null, response);
        }
        
        const phoneNumber = userData.phone.replace(/\+/g, '');
        const callAuthDoc = `call_auth_${phoneNumber}`;
        
        console.log('Looking for call auth document:', callAuthDoc);
        console.log('User phone number:', userData.phone);
        console.log('Formatted phone number:', phoneNumber);
        
        let callAuth = null;
        try {
            const authDoc = await client.sync.v1
                .services(syncServiceSid)
                .documents(callAuthDoc)
                .fetch();
            callAuth = authDoc.data;
            console.log('Found call auth:', JSON.stringify(callAuth));
        } catch (error) {
            console.error('Error fetching call auth:', error);
            console.log('Call auth document not found:', callAuthDoc);
        }
        
        if (!callAuth) {
            response.setStatusCode(403);
            response.setBody(JSON.stringify({ 
                success: false, 
                message: 'ログイン前に指定の電話番号に電話をかけて認証を行ってください' 
            }));
            return callback(null, response);
        }
        
        const expiresAt = new Date(callAuth.expiresAt);
        const now = new Date();
        
        if (now > expiresAt) {
            // Clean up expired auth
            try {
                await client.sync.v1
                    .services(syncServiceSid)
                    .documents(callAuthDoc)
                    .remove();
            } catch (error) {
                console.error('Error removing expired auth:', error);
            }
            
            response.setStatusCode(403);
            response.setBody(JSON.stringify({ 
                success: false, 
                message: '電話認証の有効期限が切れています。再度電話をかけてください' 
            }));
            return callback(null, response);
        }
        
        // Clean up successful auth
        try {
            await client.sync.v1
                .services(syncServiceSid)
                .documents(callAuthDoc)
                .remove();
        } catch (error) {
            console.error('Error removing auth after login:', error);
        }
        
        response.setStatusCode(200);
        response.setBody(JSON.stringify({ 
            success: true, 
            message: 'ログインに成功しました',
            userName: `${userData.lastName} ${userData.firstName}`
        }));
        
    } catch (error) {
        console.error('Login error:', error);
        response.setStatusCode(500);
        response.setBody(JSON.stringify({ success: false, message: 'システムエラーが発生しました' }));
    }
    
    return callback(null, response);
};