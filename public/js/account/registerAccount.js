let RegForm;

document.addEventListener('DOMContentLoaded', () => {
    RegForm = document.getElementById('Register');
    RegForm.addEventListener('submit', handleSubmit);
});

async function handleSubmit(event) {
    event.preventDefault();
    
    const username = document.getElementById('user').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('pass').value.trim();
    const password2 = document.getElementById('repeatpass').value.trim();
    
    try {
        if (password !== password2) {
            throw new Error('As senhas não são iguais!');
        }
        
        await Account.create(username, email, password);
        alert('Conta criada com sucesso!');
        window.location.href = 'login.html';
    } catch (error) {
        alert(error.message);
    }
}