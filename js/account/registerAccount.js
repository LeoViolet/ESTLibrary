let RegForm;
//iniciador de coisas on load
document.addEventListener('DOMContentLoaded', () => {  
    loadFromLocalStorage();
    RegForm = document.getElementById('Register');
    RegForm.addEventListener('submit', handleSubmit);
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
function saveToLocalStorage() {
    localStorage.setItem('userList', JSON.stringify(Account.AccountList));
    console.log('Contas salvas no localStorage!');
}
function handleSubmit(event) {
    event.preventDefault();
    //pega os valores dos inputs da pagina
    const username = document.getElementById('user').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('pass').value.trim();
    const password2 = document.getElementById('repeatpass').value.trim();
    
    
    try {
        if(password != password2){
           throw new Error(`As senhas não são iguais!`);
        }
        const newAccount= new Account(username, email, password);
        saveToLocalStorage();
        window.location.href = 'login.html';

    } catch (erro) {
        // Mostra o erro para o usuário
        alert(erro.message);
    }
    
    //debug 
    Account.AccountList.forEach(account => { 
        console.log(account);
    });
    console.log("******");
}
