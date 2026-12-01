const request = require('supertest')
const app = require('../app')
const Feedback = require('../models').Feedback

//Avoids calling the real code
jest.mock('../services/message_sorter', () => {
    return jest.fn().mockResolvedValue(['Mock Department'])
})

describe('Home page request', () => {
    it('should return the home page with the developer name', async () => {
        // AAA
        // Arrange
        // Action
        // Assert

        // Arrange -

        // Action - make a request to the home page
        const response = await request(app).get('/')

        // Assert - did it work as expected
        expect(response.status).toBe(200) // status code for ok
        expect(response.text).toContain('Ben')
    })
})

//Test suites - set of related tests that test same feature
describe('Post feedback form', () => {

    beforeEach( async () => {
        await Feedback.destroy({ truncate: true})
    })

    // Happy path - checks if this works with expected data
    it('should store posted feedback in the database', async () => {

        // Arrange - example feedback
        const exampleFeedback = {name: 'test name', email: 'test@test.com', comments: 'test comments', isCurrentStudent: 'no'}
        const urlEncodedData = new URLSearchParams(exampleFeedback).toString()

        // Action - send post request, including form data
        const response = await request(app).post('/submit-feedback').send(urlEncodedData)

        // Assert
        // check that the user sees the thankyou message

        expect(response.status).toBe(200)
        expect(response.text).toContain('We\'ve saved your feedback to the database. Here is the data you sent')

        // check that there is one new feedback in database

        const feedbacksInDatabase = await Feedback.count()
        expect(feedbacksInDatabase).toBe(1)
        // check the name, email, comments, isCurrentStudent are saved in the correct columns

        const firstFeedback = await Feedback.findOne()
        expect(firstFeedback.name).toBe('test name')

        expect(firstFeedback).toMatchObject(exampleFeedback)

        // What about departments?

        expect(firstFeedback.departments).toEqual(['Mock Department'])

    })

    // Unhappy paths - unusual, weird, unexpected data
    it('should reject feedback with no comments', async () => {
        // Arrange
        const exampleFeedback = {name: 'test name', email: "test@test.com", comments: '', isCurrentStudent: 'no'};
        const urlEncodedData = new URLSearchParams(exampleFeedback).toString()
        // Action
        const response = await request(app).post('/submit-feedback').send(urlEncodedData)

        // Assert - nothing in the database, error message shown to user
        const feedbacksInDatabase = await Feedback.count()
        expect(feedbacksInDatabase).toBe(0)
    })

    it('should display all feedback', async () => {
        // Arrange - create an example student feedback
        const exampleA = {name: 'A student', email: 'a@a.com', comments: 'A comments', isCurrentStudent: 'yes'}
        const exampleB = {name: 'B student', email: 'b@b.com', comments: 'B comments', isCurrentStudent: 'no'}
        Feedback.create(exampleA)
        Feedback.create(exampleB)

        //Action - request the admin page
        const response = await request(app).get('/admin')

        expect(response.text).toContain(exampleA.name)

        Object.values(exampleA).forEach( value => {
            expect(response.text).toContain(exampleA.name)
        })
        Object.values(exampleB).forEach( value => {
            expect(response.text).toContain(exampleB.name)
        })

    })

    // TODO - create a test for the admin page before any feedback has been saved
    // expect that the page shows the "No feedback in database" message

    it('should display no feedback message when there is no feedback in the database', async () => {

        const response = await request(app).get('/admin')
        expect(response.text).toContain('No feedback in database.')
    })

    it('displays a message about Azure', async () => {
        const response = await request(app).get('/')
        expect(response.text).toContain('Azure')
    })

})
