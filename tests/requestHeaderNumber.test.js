const cds = require('@sap/cds/lib')
const { default: axios } = require('axios')
const { GET, POST, DELETE, PATCH, expect } = cds.test(__dirname + '/..')

axios.defaults.auth = { username: 'admin', password: 'admin' }

jest.setTimeout(11111)


beforeAll(() => {
    console.log('before all')
});

afterAll(async () => {
    console.log('after All');
    await cds.shutdown();
})


describe('Draft Choreography APIs', () => {
    let draftId = []

    it('Create an RequestHeader ', async () => {
        const { status, statusText, data } = await POST(`/odata/v4/request/RequestHeader`, {
            RequestDesc: "RequestHeader0"
        })
        draftId[0] = data.ID
        expect(status).to.equal(201)
        expect(statusText).to.equal('Created')
    })

    it('+ Activate the draft', async () => {
        const response = await POST(
            `/odata/v4/request/RequestHeader(ID=${draftId[0]},IsActiveEntity=false)/buyer.portal.direct.request.draftActivate`
        )
        expect(response.status).to.eql(201)
        expect(response.data.RequestDesc).to.eql('RequestHeader0')
        expect(response.data.RequestNo).to.eql('1000000000')
    })

    it('Create second RequestHeader', async () => {
        const { status, statusText, data } = await POST(`/odata/v4/request/RequestHeader`, {
            RequestDesc: "RequestHeader1"
        })
        draftId[1] = data.ID
        expect(status).to.equal(201)
        expect(statusText).to.equal('Created')
    })
    it('+ Activate the draft', async () => {
        const response = await POST(
            `/odata/v4/request/RequestHeader(ID=${draftId[1]},IsActiveEntity=false)/buyer.portal.direct.request.draftActivate`
        )
        expect(response.status).to.eql(201)
        expect(response.data.RequestDesc).to.eql('RequestHeader1')
        expect(response.data.RequestNo).to.eql('1000000001')
    })

})