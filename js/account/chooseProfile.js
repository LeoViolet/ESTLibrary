let mainDiv = document.getElementById("profiles");

document.addEventListener('DOMContentLoaded', () => {  
    loadFromLocalStorage();
    let ac = getAccount();
    
    if (ac && ac.profiles) {
        ac.profiles.forEach(profile => {
            const childDiv = document.createElement('div');
            const img = document.createElement('img');
            img.src = profile.imageUrl;
            img.alt = profile.name;
            const nameText = document.createElement('span');
            nameText.textContent = profile.name;
            childDiv.appendChild(img);
            childDiv.appendChild(nameText);
            childDiv.addEventListener('click', () => {
                handleProfileClick(profile);
            });
            mainDiv.appendChild(childDiv);
        });
    }
    
    const manageBtn = document.getElementById('manageProfilesBtn');
    const addBtn = document.getElementById('addProfileBtn');
    
    if (manageBtn) {
        manageBtn.addEventListener('click', () => {
            window.location.href = 'manageprofiles.html';
        });
    }
    
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            window.location.href = 'addprofile.html';
        });
    }
});

function getCookie(name) {
    const cookies = document.cookie.split('; ');
    for(let cookie of cookies) {
        if(cookie.startsWith(name + '=')) {
            return cookie.split('=')[1];
        }
    }
    return null;
}

function getAccount(){  
    const userEmail = getCookie('userLogged');
    if (!userEmail) return null;
    
    for(let ac of Account.AccountList) {
        if(ac.email === userEmail){
            return ac;
        }
    } 
    return null;
}

function loadFromLocalStorage() {
    const savedUsers = localStorage.getItem('userList');
    if (savedUsers) {
        const UserData = JSON.parse(savedUsers);
        
        Account.AccountList = UserData.map(data => {
            const account = new Account(data.username, data.email, data.password);
            account.profiles = data.profiles || [];
            return account;
        });         
        console.log('Contas carregadas do localStorage!');
    }
}

function handleProfileClick(profile) {
    const profileData = {
        name: profile.name,
        imageUrl: profile.imageUrl,
    };
    document.cookie = `selectedProfile=${encodeURIComponent(JSON.stringify(profileData))}; path=/`;
    window.location.href = 'index.html';
}