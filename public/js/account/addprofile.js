let profileForm;

document.addEventListener('DOMContentLoaded', async () => {
    await loadAccountData();
    profileForm = document.getElementById('profileF');
    if (profileForm) {
        profileForm.addEventListener('submit', handleSubmit);
    }
});

let currentAccount = null;

async function loadAccountData() {
    const userEmail = getCookie('userLogged');
    if (!userEmail) return;
    
    currentAccount = await Account.findByEmail(userEmail);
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

async function handleSubmit(event) {
    event.preventDefault();
    
    const userEmail = getCookie('userLogged');
    if (!userEmail) {
        alert('Nenhum usuário logado!');
        window.location.href = 'login.html';
        return;
    }
    
    currentAccount = await Account.findByEmail(userEmail);
    if (!currentAccount) {
        alert('Conta não encontrada!');
        return;
    }
    
    if (currentAccount.profiles.length >= 5) {
        alert("Limite de perfis atingido!");
        return;
    }
    
    const pname = document.getElementById('pname').value.trim();
    const imageUrl = document.getElementById('profile').value.trim() || 'default-avatar.png';
    
    const nameExists = currentAccount.profiles.some(p => p.name === pname);
    if (nameExists) {
        alert('Um perfil já existe com esse nome!');
        return;
    }
    
    try {
        await currentAccount.addProfile(pname, imageUrl);
        
        const profileData = {
            name: pname,
            imageUrl: imageUrl
        };
        document.cookie = `selectedProfile=${encodeURIComponent(JSON.stringify(profileData))}; path=/`;
        
        alert('Perfil criado com sucesso!');
        window.location.href = 'chooseprofile.html';
    } catch (error) {
        alert(error.message);
    }
}