// JavaScript to handle user feedback form submission via AJAX to save_feedback.php

document.addEventListener('DOMContentLoaded', () => {
    const feedbackForm = document.querySelector('#user-feedback form');
    if (!feedbackForm) return;

    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = feedbackForm.querySelector('#name').value.trim();
        const email = feedbackForm.querySelector('#email').value.trim();
        const feedback = feedbackForm.querySelector('#feedback').value.trim();

        if (!name || !email || !feedback) {
            alert('Please fill in all fields.');
            return;
        }

        const feedbackData = { name, email, feedback };

        try {
            const response = await fetch('save_feedback.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(feedbackData)
            });
            const result = await response.json();
            if (result.success) {
                alert('Thank you for your feedback!');
                feedbackForm.reset();
            } else {
                alert('Failed to submit feedback: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Error submitting feedback: ' + error.message);
        }
    });
});
