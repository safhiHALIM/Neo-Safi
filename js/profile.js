document.addEventListener('DOMContentLoaded', () => {
    const profileForm = document.getElementById('profile-form');
    const usernameInput = document.getElementById('username');

    // Load user data
    const session = JSON.parse(localStorage.getItem('admin_session'));
    if (session && session.username) {
        usernameInput.value = session.username;
    }

    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const newUsername = usernameInput.value;
        const newPassword = document.getElementById('password').value;

        const data = { username: newUsername };
        if (newPassword) {
            data.password = newPassword;
        }

        try {
            const response = await fetch('/api/users/' + session.id, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                // Update local storage
                session.username = newUsername;
                localStorage.setItem('admin_session', JSON.stringify(session));
                alert('Profile updated successfully!');
                window.location.href = 'admin-dashboard.html';
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            console.error('Failed to update profile', error);
            alert('An error occurred while updating the profile.');
        }
    });
});