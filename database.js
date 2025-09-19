const SecurityDB = {

    logBreachAttempt: (data) => {
        const breaches = JSON.parse(localStorage.getItem('breachAttempts') || '[]');
        breaches.push({
            ...data,
            id: Date.now(),
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('breachAttempts', JSON.stringify(breaches));
        return breaches;
    },
    getBreachAttempts: () => {
        return JSON.parse(localStorage.getItem('breachAttempts') || '[]');
    },
    getStats: () => {
        const breaches = JSON.parse(localStorage.getItem('breachAttempts') || '[]');
        return {
            total: breaches.length,
            today: breaches.filter(b => new Date(b.timestamp).toDateString() === new Date().toDateString()).length,
            blocked: breaches.filter(b => b.blocked).length,
            sources: new Set(breaches.map(b => b.ip)).size
        };
    }
};