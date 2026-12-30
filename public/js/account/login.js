let logForm;

document.addEventListener('DOMContentLoaded', () => {
    logForm = document.getElementById('login');
    logForm.addEventListener('submit', handleSubmit);
});

async function handleSubmit(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('pass').value.trim();
    const remember = document.getElementById('remember').checked;
    
    try {
        const account = await Account.login(email, password);
        
        if (remember) {
            document.cookie = `userLogged=${account.email}; path=/; max-age=${60 * 60 * 24 * 30}`;
        } else {
            document.cookie = `userLogged=${account.email}; path=/`;
        }
        
        alert('Login realizado!');
        
        // Redirecionar baseado nos perfis
        if (account.profiles.length === 0) {
            window.location.href = 'addprofile.html';
        } else {
            window.location.href = 'chooseprofile.html';
        }
    } catch (error) {
        alert(error.message);
    }
}