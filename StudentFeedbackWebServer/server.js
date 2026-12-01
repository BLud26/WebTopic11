const app = require('./app')

// Start server running
const port = process.env.PORT || 3000

const server = app.listen(port, function (error) {
    // Express 5 calls this on failure too, with the error
    if (error) {
        console.error('Server could not start:', error.message)
        process.exit(1)
    }
    console.log('Server running on port ' + server.address().port)
})