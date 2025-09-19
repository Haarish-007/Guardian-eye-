const express = require('express');
const app = express(); 
const port = 3000;


const { DFASimulator } = require('./index');
const dfa = new DFASimulator(); 

app.use(express.json());


app.post('/api/check-request', (req, res) => {
    
    const { userKey, requestMethod } = req.body;

   
    if (!userKey || !requestMethod) {
        return res.status(400).json({ error: 'Missing userKey or requestMethod in body.' });
    }

    
    const result = dfa.processRequest(userKey, requestMethod);

    const response = {
        message: `Request processed. State moved from ${result.previousState} to ${result.newState}.`,
        violation: result.isViolation
    };

   
    if (result.isViolation) {
        return res.status(429).json(response);
    } else {
       
        return res.status(200).json(response);
    }
});


app.listen(port, () => {
    console.log(`Guardian Eye API server listening on http://localhost:${port}`);
});