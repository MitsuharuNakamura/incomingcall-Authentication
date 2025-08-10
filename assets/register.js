document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        errorMessage.textContent = '';
        successMessage.textContent = '';
        
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (password !== confirmPassword) {
            errorMessage.textContent = 'パスワードが一致しません';
            return;
        }
        
        const formData = {
            lastName: document.getElementById('lastName').value,
            firstName: document.getElementById('firstName').value,
            email: document.getElementById('email').value,
            phone: '+81' + document.getElementById('phone').value.replace(/^0/, ''),
            password: password
        };
        
        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const text = await response.text();
            console.log('Raw response text:', text);
            
            let data;
            try {
                data = JSON.parse(text);
                // If the result is a string, try to parse it again (double-encoded JSON)
                if (typeof data === 'string') {
                    data = JSON.parse(data);
                }
            } catch (parseError) {
                console.error('JSON parsing error:', parseError);
                throw new Error('Invalid JSON response');
            }
            
            console.log('Final data:', data);
            
            if (response.ok && data.success) {
                successMessage.textContent = 'SMSを送信しました。認証コードを確認してください。';
                
                localStorage.setItem('tempEmail', formData.email);
                localStorage.setItem('tempPhone', formData.phone);
                
                setTimeout(() => {
                    window.location.href = 'otp.html';
                }, 2000);
            } else {
                errorMessage.textContent = data.message || '登録に失敗しました';
            }
        } catch (error) {
            console.error('登録エラー:', error);
            errorMessage.textContent = 'システムエラーが発生しました';
        }
    });
});