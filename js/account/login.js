let logForm;
//iniciador de coisas on load
document.addEventListener('DOMContentLoaded', () => {  
    loadFromLocalStorage();
    logForm = document.getElementById('login');
    logForm.addEventListener('submit', handleSubmit);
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

function handleSubmit(event) {
    event.preventDefault();
    //pega os valores dos inputs da pagina
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('pass').value.trim();
    const remember = document.getElementById('remember').checked;
    let userFound = null;
    Account.AccountList.forEach(ac => {
        if(ac.email == email && ac.password == password){
            userFound = ac;
        }
    });

    if(userFound) {
        if(remember) {
            // salva o cookie por 30 dias
            document.cookie = `userLogged=${userFound.email}; path=/; max-age=${60 * 60 * 24 * 30}`;
        } else {
            // só até o fim da sessão
            document.cookie = `userLogged=${userFound.email}; path=/`;
        }
        
        alert('Login realizado! Cookie criado.');
        if(userFound.profiles.length = 0){
            window.location.href = 'addprofile.html';
            console.log("teste");
        }
        window.location.href = 'addprofile.html';
    } else {
        alert('Email ou senha inválidos!');
    }
}
