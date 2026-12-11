// Voice webhook ("A call comes in") for the Twilio phone number.
// Twilio answers the call when it executes the TwiML returned here, so this
// handler runs at the moment the call is connected. We record the call
// authentication, play a voice message, then hang up.
const SAY_OPTIONS = { language: 'ja-JP', voice: 'Polly.Mizuki' };

const MESSAGE_SUCCESS = 'お電話ありがとうございます。Twilio証券です。着信認証が完了しました。3分以内にログインしてください。このまま電話をお切りください。';
const MESSAGE_ERROR = 'お電話ありがとうございます。Twilio証券です。申し訳ございません。現在、着信認証を完了できませんでした。しばらくしてから再度おかけ直しください。';

exports.handler = async function(context, event, callback) {
    console.log('Incoming call webhook received:', JSON.stringify(event, null, 2));

    const twiml = new Twilio.twiml.VoiceResponse();

    const from = event.From;
    const callStatus = event.CallStatus;
    const direction = event.Direction;

    // Only process inbound calls
    if (direction !== 'inbound' || !from) {
        console.log('Ignoring non-inbound call:', direction);
        twiml.hangup();
        return callback(null, twiml);
    }

    let authSaved = false;

    try {
        console.log(`Processing connected inbound call from ${from} (status: ${callStatus})`);

        const client = context.getTwilioClient();
        const syncServiceSid = context.SYNC_SERVICE_SID || 'default';

        // Save call authentication data
        const callData = {
            from: from,
            callSid: event.CallSid,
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

        authSaved = true;
        console.log('Call authentication data saved successfully');

    } catch (error) {
        console.error('Error processing incoming call webhook:', error);
    }

    // Play the voice message, then hang up
    twiml.pause({ length: 1 });
    twiml.say(SAY_OPTIONS, authSaved ? MESSAGE_SUCCESS : MESSAGE_ERROR);
    twiml.hangup();

    callback(null, twiml);
};
