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
    let draftId, requestHeaderId

    it('Create an RequestHeader ', async () => {
        const { status, statusText, data } = await POST(`/odata/v4/request/RequestHeader`, {
            RequestDesc: "RequestHeaderFromTests4"
        })
        draftId = data.ID
        expect(status).to.equal(201)
        expect(statusText).to.equal('Created')
    })

    it('+ Activate the draft', async () => {
        const response = await POST(
            `/odata/v4/request/RequestHeader(ID=${draftId},IsActiveEntity=false)/buyer.portal.direct.request.draftActivate`
        )
        expect(response.status).to.eql(201)
        expect(response.data.RequestDesc).to.eql('RequestHeaderFromTests4')
        expect(response.data.RequestNo).to.eql('1000000000')
    })

    it('+ Test the ReuestHeader status', async () => {
        const {
            status,
            data: { ID, StatusCode_Code }
        } = await GET(`/odata/v4/request/RequestHeader(ID=${draftId},IsActiveEntity=true)`)
        requestHeaderId = ID
        expect(StatusCode_Code).to.eql('S')
        expect(status).to.eql(200)
    })


    it('+ Should Close the RequestHeader', async () => {
        const req = await DELETE(
            `odata/v4/request/RequestHeader(ID=${requestHeaderId},IsActiveEntity=true)`,
            {}
        )
        expect(req.status).to.equal(204)
    })
})