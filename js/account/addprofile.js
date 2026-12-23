let profileForm;
//iniciador de coisas on load
document.addEventListener('DOMContentLoaded', () => {  
    loadFromLocalStorage();
    profileForm = document.getElementById('profileF');
    profileForm.addEventListener('submit', handleSubmit);
});

function loadFromLocalStorage() {
    const savedUsers = localStorage.getItem('userList');
    if (savedUsers) {
        const UserData = JSON.parse(savedUsers);
        
        // Restaura os dados
        Account.AccountList = UserData.map(data => {
            const account = new Account(data.username, data.email, data.password);
            account.profiles = data.profiles || []; // Restaura os profiles
            return account;
        });         
        console.log('Contas carregadas do localStorage!');
    }
}
function getCookie(name) {
    const cookies = document.cookie.split('; ');
    for(let cookie of cookies) {
        if(cookie.startsWith(name + '=')) {
            return cookie.split('=')[1];
        }
    }
    return null;
}
function handleSubmit(event) {
    event.preventDefault();
    
    //pega o email
    const userEmail = getCookie('userLogged');
    if (!userEmail) {
        alert('Nenhum usuário logado!');
        window.location.href = 'login.html';
        return;
    }
    //pega a conta
    const account = Account.AccountList.find(ac => ac.email === userEmail);
    if (!account) {
        alert('Conta não encontrada!');
        return;
    }
    
    //verifica a quantidade de perfis na conta
    if (account.profiles.length >= 5) {
        alert("Limite de perfis atingido!");
        return;
    }
    
    //pega os input
    const pname = document.getElementById('pname').value.trim();
    const imageUrl = document.getElementById('profile').value.trim();
    
    //cria e salva no localstorage
    account.profiles.forEach(pr => {
        if (pr.name === pname) {
        alert('Um perfil ja existe com esse nome!');
        return;
    }});
    let profile = new Profile(pname, imageUrl);
    account.profiles.push(profile);
    localStorage.setItem('userList', JSON.stringify(Account.AccountList));
    
    alert('Perfil criado com sucesso!');
    console.log('Perfis da conta:', account.profiles);
    profileForm.reset();
}