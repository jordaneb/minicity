var express = require('express');
var path = require('path');

const app = express()
const port = 3000

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
})

app.use('/static', express.static('static'))

app.listen(port, () => {
    console.log('Server started.')
})