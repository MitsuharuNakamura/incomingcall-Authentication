document.addEventListener('DOMContentLoaded', function() {
    const otpInputs = document.querySelectorAll('.otp-input');
    const otpForm = document.getElementById('otpForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const resendBtn = document.getElementById('resendBtn');
    
    const tempPhone = localStorage.getItem('tempPhone');
    const tempEmail = localStorage.getItem('tempEmail');
    
    if (!tempPhone || !tempEmail) {
        window.location.href = 'register.html';
        return;
    }
    
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            if (e.target.value.length === 1 && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                otpInputs[index - 1].focus();
            }
        });
        
        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').slice(0, 6);
            const digits = pastedData.split('');
            
            digits.forEach((digit, i) => {
                if (i < otpInputs.length && /^[0-9]$/.test(digit)) {
                    otpInputs[i].value = digit;
                }
            });
            
            const lastFilledIndex = Math.min(digits.length - 1, otpInputs.length - 1);
            otpInputs[lastFilledIndex].focus();
        });
    });
    
    otpForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        errorMessage.textContent = '';
        successMessage.textContent = '';
        
        let otpCode = '';
        otpInputs.forEach(input => {
            otpCode += input.value;
        });
        
        if (otpCode.length !== 6) {
            errorMessage.textContent = '6桁の認証コードを入力してください';
            return;
        }
        
        try {
            const response = await fetch('/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    phone: tempPhone,
                    code: otpCode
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
                successMessage.textContent = '認証が完了しました。ログイン画面に移動します...';
                
                localStorage.removeItem('tempPhone');
                localStorage.removeItem('tempEmail');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                errorMessage.textContent = data.message || '認証に失敗しました';
            }
        } catch (error) {
            console.error('認証エラー:', error);
            errorMessage.textContent = 'システムエラーが発生しました';
        }
    });
    
    resendBtn.addEventListener('click', async function() {
        errorMessage.textContent = '';
        successMessage.textContent = '';
        
        try {
            const response = await fetch('/resend-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    phone: tempPhone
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
                successMessage.textContent = '認証コードを再送信しました';
                otpInputs.forEach(input => input.value = '');
                otpInputs[0].focus();
            } else {
                errorMessage.textContent = data.message || '再送信に失敗しました';
            }
        } catch (error) {
            console.error('再送信エラー:', error);
            errorMessage.textContent = 'システムエラーが発生しました';
        }
    });
    
    otpInputs[0].focus();
});