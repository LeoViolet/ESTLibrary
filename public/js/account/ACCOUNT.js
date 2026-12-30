class Account {
    static AccountList = [];
    
    constructor(id, username, email, password) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.profiles = [];
    }
    
    static async create(username, email, password) {
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error);
            }
            
            const newAccount = new Account(data.accountId, username, email, password);
            return newAccount;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    static async login(email, password) {
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error);
            }
            
            const account = new Account(data.accountId, data.username, data.email, password);
            await account.loadProfiles();
            
            return account;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    async loadProfiles() {
        try {
            const response = await fetch(`/api/profiles/${this.id}`);
            const profilesData = await response.json();
            
            this.profiles = profilesData.map(p => new Profile(p.id, p.name, p.imageUrl));
            return this.profiles;
        } catch (error) {
            return [];
        }
    }
    
    async addProfile(name, imageUrl) {
        try {
            const response = await fetch('/api/profiles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accountId: this.id,
                    name: name,
                    imageUrl: imageUrl
                })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error);
            }
            
            const newProfile = new Profile(data.profileId, name, imageUrl);
            this.profiles.push(newProfile);
            return newProfile;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    async updateProfile(profileId, newName, newImageUrl) {
        try {
            const response = await fetch(`/api/profiles/${profileId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName, imageUrl: newImageUrl })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error);
            }
            
            const profile = this.profiles.find(p => p.id === profileId);
            if (profile) {
                profile.name = newName;
                profile.imageUrl = newImageUrl;
            }
            
            return true;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    async deleteProfile(profileId) {
        try {
            const response = await fetch(`/api/profiles/${profileId}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error);
            }
            
            this.profiles = this.profiles.filter(p => p.id !== profileId);
            return true;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    static async findByEmail(email) {
        try {
            const response = await fetch(`/api/account?email=${email}`);
            const data = await response.json();
            
            if (!data || data.error) return null;
            
            const account = new Account(data.id, data.username, data.email, '');
            await account.loadProfiles();
            return account;
        } catch (error) {
            return null;
        }
    }
    
    static async loadAllAccounts() {
        try {
            const response = await fetch('/api/accounts');
            const accounts = await response.json();
            
            Account.AccountList = [];
            for (const acc of accounts) {
                const account = new Account(acc.id, acc.username, acc.email, '');
                await account.loadProfiles();
                Account.AccountList.push(account);
            }
            
            return Account.AccountList;
        } catch (error) {
            return [];
        }
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await checkAdminAccount();
});

async function checkAdminAccount() {
    try {
        const admin = await Account.findByEmail('admin@admin.com');
        if (!admin) {
            await Account.create('admin', 'admin@admin.com', '123');
        }
    } catch (error) {
        // Silently fail
    }
}