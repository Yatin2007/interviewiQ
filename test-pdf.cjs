const fs = require('fs');
const pdf = require('pdf-parse');
let dataBuffer = fs.readFileSync('c:/Users/lucky/OneDrive/Desktop/resume_AIML (2).pdf');
pdf(dataBuffer).then(function(data) {
    console.log('Extracted length:', data.text.length);
    console.log('Preview:', data.text.substring(0,200));
}).catch(console.error);
