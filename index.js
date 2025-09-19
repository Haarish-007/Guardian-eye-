class DFASimulator {
    constructor() {
        
        this.userStates = {};
    }
    processRequest(userKey, requestMethod) {
        let currentState = this.userStates[userKey] || 'S0';
        let nextState;
        if (requestMethod === 'GET') {
            if (currentState === 'S0') nextState = 'S1';
            else if (currentState === 'S1') nextState = 'S2';
            else if (currentState === 'S2') nextState = 'S3'; // TRIGGER!
            else if (currentState === 'S3') nextState = 'S3'; // Stay in trigger state
            else nextState = 'S0'; // Safety net
        } else {
            // If it's NOT a GET (a POST, PUT, etc.), reset to S0
            nextState = 'S0';
        }
        this.userStates[userKey] = nextState;
        return {
            userKey: userKey,
            previousState: currentState,
            newState: nextState,
            isViolation: nextState === 'S3' 
        };
    }
    getState(userKey) {
        return this.userStates[userKey] || 'S0';
    }
    resetState(userKey) {
        this.userStates[userKey] = 'S0';
    }
}
module.exports = { DFASimulator };