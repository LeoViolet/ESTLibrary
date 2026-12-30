let currentProfileIndex = null;
let currentAccount = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadAccountData();
    
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = 'chooseprofile.html';
        });
    }
    
    const closeModal = document.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancelEditBtn');
    
    if (closeModal) closeModal.addEventListener('click', closeModalHandler);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModalHandler);
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('editModal');
        if (e.target === modal) closeModalHandler();
    });
    
    const editForm = document.getElementById('editProfileForm');
    if (editForm) editForm.addEventListener('submit', handleEditProfile);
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

async function loadAccountData() {
    const userEmail = getCookie('userLogged');
    if (!userEmail) {
        window.location.href = 'login.html';
        return;
    }
    
    currentAccount = await Account.findByEmail(userEmail);
    
    if (currentAccount && currentAccount.profiles && currentAccount.profiles.length > 0) {
        displayProfiles(currentAccount.profiles);
    } else {
        showNoProfilesMessage();
    }
}

function displayProfiles(profiles) {
    const container = document.getElementById('profilesList');
    container.innerHTML = '';
    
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
        editBtn.addEventListener('click', () => openEditModal(profile.id, index));
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Eliminar';
        deleteBtn.addEventListener('click', () => confirmDeleteProfile(profile.id, profile.name, index));
        
        profileActions.appendChild(editBtn);
        profileActions.appendChild(deleteBtn);
        
        profileCard.appendChild(profileInfo);
        profileCard.appendChild(profileActions);
        
        container.appendChild(profileCard);
    });
}

function showNoProfilesMessage() {
    const container = document.getElementById('profilesList');
    container.innerHTML = '<div class="profile-card" style="justify-content: center;"><div class="profile-info"><span>Nenhum perfil encontrado. Crie um perfil primeiro!</span></div></div>';
}

let editingProfileId = null;

function openEditModal(profileId, index) {
    editingProfileId = profileId;
    currentProfileIndex = index;
    const profile = currentAccount.profiles[index];
    
    if (profile) {
        document.getElementById('editName').value = profile.name;
        document.getElementById('editImageUrl').value = profile.imageUrl;
        document.getElementById('editModal').style.display = 'block';
    }
}

async function handleEditProfile(e) {
    e.preventDefault();
    
    const newName = document.getElementById('editName').value.trim();
    const newImageUrl = document.getElementById('editImageUrl').value.trim();
    
    if (!newName || !newImageUrl) {
        alert('Por favor, preencha todos os campos!');
        return;
    }
    
    // Verificar nome duplicado
    const nameExists = currentAccount.profiles.some((profile, idx) => 
        idx !== currentProfileIndex && profile.name === newName
    );
    
    if (nameExists) {
        alert('Já existe um perfil com este nome!');
        return;
    }
    
    try {
        await currentAccount.updateProfile(editingProfileId, newName, newImageUrl);
        await loadAccountData(); // Recarregar dados
        closeModalHandler();
        alert('Perfil atualizado com sucesso!');
    } catch (error) {
        alert(error.message);
    }
}

async function confirmDeleteProfile(profileId, profileName, index) {
    if (confirm(`Tem certeza que deseja eliminar o perfil "${profileName}"? Esta ação não pode ser desfeita.`)) {
        try {
            await currentAccount.deleteProfile(profileId);
            await loadAccountData(); // Recarregar dados
            alert('Perfil eliminado com sucesso!');
        } catch (error) {
            alert(error.message);
        }
    }
}

function closeModalHandler() {
    document.getElementById('editModal').style.display = 'none';
    editingProfileId = null;
    currentProfileIndex = null;
    document.getElementById('editProfileForm').reset();
}