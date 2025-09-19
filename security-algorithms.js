class RateLimiter {
    constructor(maxAttempts, timeWindowMs) {
        this.attempts = new Map(); 
        this.maxAttempts = maxAttempts;
        this.timeWindowMs = timeWindowMs;
    }

    checkRate(ip) {
        const now = Date.now();
        let userAttempts = this.attempts.get(ip) || { 
            count: 0, 
            firstAttempt: now, 
            lastAttempt: now 
        };
        if (now - userAttempts.firstAttempt > this.timeWindowMs) {
            userAttempts = { count: 0, firstAttempt: now, lastAttempt: now };
        }

        userAttempts.count++;
        userAttempts.lastAttempt = now;
        this.attempts.set(ip, userAttempts);

        return userAttempts.count <= this.maxAttempts;
    }

    getAttempts(ip) {
        return this.attempts.get(ip) || { count: 0, firstAttempt: 0, lastAttempt: 0 };
    }

    resetAttempts(ip) {
        this.attempts.delete(ip);
    }
}

class ExponentialBackoff {
    constructor() {
        this.lockouts = new Map(); // IP -> {lockUntil, attemptCount}
    }

    checkLockout(ip) {
        const now = Date.now();
        const lockout = this.lockouts.get(ip);
        
        if (!lockout) return { isLocked: false, timeLeft: 0 };
        if (now < lockout.lockUntil) {
            return { 
                isLocked: true, 
                timeLeft: Math.ceil((lockout.lockUntil - now) / 1000) 
            };
        }
        
        return { isLocked: false, timeLeft: 0 };
    }

    recordFailure(ip) {
        const now = Date.now();
        let lockout = this.lockouts.get(ip) || { attemptCount: 0, lockUntil: 0 };
        
        lockout.attemptCount++;
        const lockTimes = [1, 5, 15, 60, 240]; // minutes
        const lockIndex = Math.min(lockout.attemptCount - 1, lockTimes.length - 1);
        const lockDuration = lockTimes[lockIndex] * 60 * 1000;
        
        lockout.lockUntil = now + lockDuration;
        this.lockouts.set(ip, lockout);
        
        return lockDuration;
    }

    reset(ip) {
        this.lockouts.delete(ip);
    }
}

// Create instances with optimal settings
const rateLimiter = new RateLimiter(5, 15 * 60 * 1000); // 5 attempts per 15 minutes
const backoffManager = new ExponentialBackoff();

// Utility function to get client IP (simplified for demo)
function getClientIP() {
    // In real application, you'd get this from the request headers
    // For demo, we'll use a random IP
    return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RateLimiter, ExponentialBackoff, rateLimiter, backoffManager, getClientIP };
}