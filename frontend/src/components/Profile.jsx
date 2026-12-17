import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import './Profile.css';

function getProfileImageUrl(profileimage) {
    if (typeof profileimage !== 'string' || !profileimage.trim()) {
        return null;
    }

    const imagePath = profileimage.trim();
    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    const normalizedPath = imagePath.replace(/\\/g, '/');
    if (/fakepath/i.test(normalizedPath)) {
        return null;
    }

    const imagesIndex = normalizedPath.toLowerCase().lastIndexOf('/images/');
    if (imagesIndex < 0 && /^[a-z]:\//i.test(normalizedPath)) {
        return null;
    }
    const publicImagePath = imagesIndex >= 0
        ? normalizedPath.slice(imagesIndex)
        : normalizedPath.startsWith('images/')
            ? `/${normalizedPath}`
            : normalizedPath.startsWith('/')
                ? normalizedPath
                : `/${normalizedPath}`;

    return `http://localhost:3000${publicImagePath}`;
}

export default function Profile() {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', profileimage: null });
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await api.get('/users/profile');
                setUser(data);
                setFormData({
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    profileimage: null,
                });
            } catch (error) {
                console.error('Error fetching profile:', error);
                setError(error.response?.data?.error || 'Nem sikerült betölteni a profilt.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
    };

    const handleProfileImageChange = (event) => {
        setFormData((current) => ({
            ...current,
            profileimage: event.target.files?.[0] || null,
        }));
    };

    const handleEdit = () => {
        setFormData({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            profileimage: null,
        });
        setError('');
        setMessage('');
        setIsEditing(true);
    };

    const handleCancel = () => {
        setFormData({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            profileimage: null,
        });
        setError('');
        setIsEditing(false);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSaving(true);
        setError('');
        setMessage('');

        try {
            const profileData = new FormData();
            profileData.append('name', formData.name);
            profileData.append('email', formData.email);
            profileData.append('phone', formData.phone);
            if (formData.profileimage) {
                profileData.append('profilkep', formData.profileimage);
            }

            const { data } = await api.post('/users/update', profileData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser((current) => ({
                ...current,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                ...(data.profileimage ? { profileimage: data.profileimage } : {}),
            }));
            setImageFailed(false);
            setIsEditing(false);
            setMessage('A profil adatai sikeresen frissültek.');
        } catch (saveError) {
            console.error('Error updating profile:', saveError);
            setError(saveError.response?.data?.error || 'Nem sikerült menteni a profil adatait.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <main className="profile-page"><p className="profile-feedback">Profil betöltése...</p></main>;
    }

    if (!user) {
        return <main className="profile-page"><p className="profile-feedback profile-error">{error}</p></main>;
    }

    const profileImageUrl = getProfileImageUrl(user.profileimage);

    return (
        <main className="profile-page">
            <h1>Felhasználói profil</h1>
            <form className="profile-card" onSubmit={handleSubmit}>
                <div className="profile-summary">
                    {profileImageUrl && !imageFailed ? (
                        <img
                            src={profileImageUrl}
                            alt="Profilkép"
                            className="profile-avatar"
                            onError={() => setImageFailed(true)}
                        />
                    ) : (
                        <div className="profile-avatar profile-avatar-letter" aria-label="Profilkép">
                            {(user.name || user.nev || "A").charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div className="profile-identity">
                        {isEditing ? (
                            <>
                                <label className="profile-field">
                                    <span>Név</span>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        maxLength="100"
                                    />
                                </label>
                                <label className="profile-field">
                                    <span>Email</span>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        maxLength="255"
                                    />
                                </label>
                                <label className="profile-field profile-image-field">
                                    <span>Profilkép cseréje</span>
                                    <input
                                        type="file"
                                        name="profilkep"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleProfileImageChange}
                                    />
                                </label>
                            </>
                        ) : (
                            <>
                                <h2>{user.name || user.nev || 'Felhasználó'}</h2>
                                <p>{user.email || ''}</p>
                            </>
                        )}
                    </div>

                    {isEditing ? (
                        <div className="profile-actions">
                            <button className="edit-profile-button" type="submit" disabled={isSaving}>
                                {isSaving ? 'Mentés...' : 'Mentés'}
                            </button>
                            <button className="cancel-profile-button" type="button" onClick={handleCancel} disabled={isSaving}>
                                Mégse
                            </button>
                        </div>
                    ) : (
                        <button className="edit-profile-button" type="button" onClick={handleEdit}>
                            Szerkesztés
                        </button>
                    )}
                </div>

                <div className="profile-details">
                    <p className="profile-label">Telefonszám:</p>
                    {isEditing ? (
                        <input
                            className="profile-phone-input"
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            maxLength="30"
                        />
                    ) : (
                        <p className="profile-value">{user.phone || user.telefon || '-'}</p>
                    )}
                </div>
                {error && <p className="profile-feedback profile-error" role="alert">{error}</p>}
                {message && <p className="profile-feedback profile-success" role="status">{message}</p>}
            </form>
        </main>
    )
}