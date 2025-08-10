document.addEventListener('DOMContentLoaded', async function() {
    const phoneNumberElement = document.getElementById('twilioPhoneNumber');
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    
    try {
        const response = await fetch('/get-phone-number');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        console.log('Raw response text:', text);
        
        if (!text) {
            throw new Error('Empty response body');
        }
        
        let data;
        try {
            // First try to parse as JSON
            data = JSON.parse(text);
            console.log('Parsed data:', data);
            
            // If the result is a string, try to parse it again (double-encoded JSON)
            if (typeof data === 'string') {
                data = JSON.parse(data);
                console.log('Double-parsed data:', data);
            }
        } catch (parseError) {
            console.error('JSON parsing error:', parseError);
            throw new Error('Invalid JSON response');
        }
        
        console.log('Final data:', data);
        console.log('phoneNumber value:', data.phoneNumber);
        
        if (data && data.phoneNumber) {
            // +81を0に置き換えて日本の電話番号形式で表示
            const displayNumber = data.phoneNumber.replace(/^\+81/, '0');
            phoneNumberElement.textContent = displayNumber;
        } else {
            phoneNumberElement.textContent = '設定エラー';
        }
    } catch (error) {
        console.error('電話番号の取得に失敗しました:', error);
        phoneNumberElement.textContent = '読み込みエラー';
    }
    
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        errorMessage.textContent = '';
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });
            
            const text = await response.text();
            let data;
            try {
                data = JSON.parse(text);
                if (typeof data === 'string') {
                    data = JSON.parse(data);
                }
            } catch (parseError) {
                console.error('JSON parsing error:', parseError);
                throw new Error('Invalid JSON response');
            }
            
            if (response.ok && data.success) {
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userName', data.userName);
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = data.message || 'ログインに失敗しました';
            }
        } catch (error) {
            console.error('ログインエラー:', error);
            errorMessage.textContent = 'システムエラーが発生しました';
        }
    });
});