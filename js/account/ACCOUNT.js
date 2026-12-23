class Account{

    static AccountList = [];
    constructor(username, email, password){
        Account.AccountList.forEach(ac => {
            if(ac.email== email)
                throw new Error(`Já existe uma conta associada a esse email!`)            
        });
        this.username = username;
        this.email = email;
        this.password = password;
        this.profiles = new Array;

        Account.AccountList.push(this); 
    }


    
}

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAccount();
})

function checkAdminAccount(){
    const savedUsers = localStorage.getItem('userList');
    if (!savedUsers){
        const admin = new Account('admin', 'admin@admin.com', 123);
        localStorage.setItem('userList', JSON.stringify(Account.AccountList));
    }
}