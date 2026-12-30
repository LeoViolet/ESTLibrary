let mainDiv = document.getElementById("profiles");
let currentAccount = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadAccountAndProfiles();
    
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

async function loadAccountAndProfiles() {
    const userEmail = getCookie('userLogged');
    if (!userEmail) {
        window.location.href = 'login.html';
        return;
    }
    
    currentAccount = await Account.findByEmail(userEmail);
    
    if (currentAccount && currentAccount.profiles && currentAccount.profiles.length > 0) {
        displayProfiles(currentAccount.profiles);
    } else if (currentAccount && currentAccount.profiles.length === 0) {
        mainDiv.innerHTML = '<div class="no-profiles">Nenhum perfil encontrado. Crie um perfil primeiro!</div>';
    }
}

function displayProfiles(profiles) {
    mainDiv.innerHTML = '';
    
    profiles.forEach(profile => {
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

function handleProfileClick(profile) {
    const profileData = {
        id: profile.id,
        name: profile.name,
        imageUrl: profile.imageUrl
    };
    
    document.cookie = `selectedProfile=${encodeURIComponent(JSON.stringify(profileData))}; path=/`;
    
    window.location.href = 'index.html';
}