let currentProfileIndex = null;
let currentAccount = null;

document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    currentAccount = getAccount();
    
    if (currentAccount && currentAccount.profiles) {
        displayProfiles(currentAccount.profiles);
    } else {
        showNoProfilesMessage();
    }
    
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = 'chooseprofile.html';
        });
    }
    
    const closeModal = document.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancelEditBtn');
    
    if (closeModal) {
        closeModal.addEventListener('click', closeModalHandler);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModalHandler);
    }
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('editModal');
        if (e.target === modal) {
            closeModalHandler();
        }
    });
    
    const editForm = document.getElementById('editProfileForm');
    if (editForm) {
        editForm.addEventListener('submit', handleEditProfile);
    }
});

function displayProfiles(profiles) {
    const container = document.getElementById('profilesList');
    
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    
    if (profiles.length === 0) {
        showNoProfilesMessage();
        return;
    }
    
    profiles.forEach((profile, index) => {
        const profileCard = document.createElement('div');
        profileCard.className = 'profile-card';
        
        const profileInfo = document.createElement('div');
        profileInfo.className = 'profile-info';
        
        const img = document.createElement('img');
        img.src = profile.imageUrl;
        img.alt = profile.name;
        
        const nameSpan = document.createElement('span');
        nameSpan.textContent = profile.name;
        
        profileInfo.appendChild(img);
        profileInfo.appendChild(nameSpan);
        
        const profileActions = document.createElement('div');
        profileActions.className = 'profile-actions';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = '✏️ Editar';
        editBtn.dataset.index = index;
        editBtn.addEventListener('click', (e) => {
            const idx = parseInt(editBtn.dataset.index);
            openEditModal(idx);
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Eliminar';
        deleteBtn.dataset.index = index;
        deleteBtn.addEventListener('click', (e) => {
            const idx = parseInt(deleteBtn.dataset.index);
            confirmDeleteProfile(idx);
        });
        
        profileActions.appendChild(editBtn);
        profileActions.appendChild(deleteBtn);
        
        profileCard.appendChild(profileInfo);
        profileCard.appendChild(profileActions);
        
        container.appendChild(profileCard);
    });
}

function showNoProfilesMessage() {
    const container = document.getElementById('profilesList');
    
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    
    const profileCard = document.createElement('div');
    profileCard.className = 'profile-card';
    profileCard.style.justifyContent = 'center';
    
    const profileInfo = document.createElement('div');
    profileInfo.className = 'profile-info';
    
    const messageSpan = document.createElement('span');
    messageSpan.textContent = 'Nenhum perfil encontrado. Crie um perfil primeiro!';
    
    profileInfo.appendChild(messageSpan);
    profileCard.appendChild(profileInfo);
    container.appendChild(profileCard);
}

function openEditModal(index) {
    currentProfileIndex = index;
    const profile = currentAccount.profiles[index];
    
    if (profile) {
        document.getElementById('editName').value = profile.name;
        document.getElementById('editImageUrl').value = profile.imageUrl;
        
        const modal = document.getElementById('editModal');
        modal.style.display = 'block';
    }
}

function handleEditProfile(e) {
    e.preventDefault();
    
    const newName = document.getElementById('editName').value.trim();
    const newImageUrl = document.getElementById('editImageUrl').value.trim();
    
    if (!newName || !newImageUrl) {
        alert('Por favor, preencha todos os campos!');
        return;
    }
    
    const nameExists = currentAccount.profiles.some((profile, index) => 
        index !== currentProfileIndex && profile.name === newName
    );
    
    if (nameExists) {
        alert('Já existe um perfil com este nome!');
        return;
    }
    
    currentAccount.profiles[currentProfileIndex].name = newName;
    currentAccount.profiles[currentProfileIndex].imageUrl = newImageUrl;
    
    saveToLocalStorage();
    
    displayProfiles(currentAccount.profiles);
    
    closeModalHandler();
    
    alert('Perfil atualizado com sucesso!');
}

function confirmDeleteProfile(index) {
    const profileName = currentAccount.profiles[index].name;
    
    if (confirm(`Tem certeza que deseja eliminar o perfil "${profileName}"? Esta ação não pode ser desfeita.`)) {
        deleteProfile(index);
    }
}

function deleteProfile(index) {
    currentAccount.profiles.splice(index, 1);
    
    saveToLocalStorage();
    
    displayProfiles(currentAccount.profiles);
    
    alert('Perfil eliminado com sucesso!');
}

function saveToLocalStorage() {
    const accountIndex = Account.AccountList.findIndex(ac => ac.email === currentAccount.email);
    if (accountIndex !== -1) {
        Account.AccountList[accountIndex] = currentAccount;
    }
    
    localStorage.setItem('userList', JSON.stringify(Account.AccountList));
    console.log('Alterações guardadas no localStorage!');
}

function closeModalHandler() {
    const modal = document.getElementById('editModal');
    modal.style.display = 'none';
    currentProfileIndex = null;
    document.getElementById('editProfileForm').reset();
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

function getAccount() {
    const userEmail = getCookie('userLogged');
    if (!userEmail) {
        window.location.href = 'login.html';
        return null;
    }
    
    for(let ac of Account.AccountList) {
        if(ac.email === userEmail) {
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