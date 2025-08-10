document.addEventListener('DOMContentLoaded', function() {
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    const logoutBtn = document.getElementById('logoutBtn');
    const userNameElement = document.getElementById('userName');
    const lastLoginElement = document.getElementById('lastLogin');
    
    if (!userEmail) {
        window.location.href = 'index.html';
        return;
    }
    
    if (userName) {
        userNameElement.textContent = userName + ' 様';
    }
    
    const now = new Date();
    const formattedDate = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    lastLoginElement.textContent = formattedDate;
    
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (confirm('ログアウトしますか？')) {
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userName');
            window.location.href = 'index.html';
        }
    });
});