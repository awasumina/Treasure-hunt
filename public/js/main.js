document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('passwordForm');
    const riddleContainer = document.getElementById('riddleContainer');
    const finalContainer = document.getElementById('finalContainer');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const passwordInput = document.getElementById('passwordInput').value;

        try {
            const response = await fetch('/qr/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password: passwordInput }),
            });

            const data = await response.json();

            if (data.success) {
                if (data.isFinal) {
                    finalContainer.innerHTML = `<h2>${data.finalAnswer}</h2>`;
                    riddleContainer.style.display = 'none';
                    finalContainer.style.display = 'block';
                } else {
                    riddleContainer.innerHTML = `<h2>${data.riddle}</h2>`;
                }
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
});