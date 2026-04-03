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

describe('Test GET Endpoints', () => {
    it('Should Check Material Service', async () => {
        const { data } = await GET`/odata/v4/request/Material`
        expect(data.value).to.have.lengthOf('1000')
    })
    it('Should Check Currencies Service', async () => {
        const service = await cds.connect.to('buyer.portal.direct.request');
        const { Currencies } = service.entities
        expect(await SELECT.from(Currencies)).to.have.length('203')

    })
    it('Test Expand Entity Endpoint', async () => {
        const { data } = await GET`/odata/v4/request/RequestItem?$expand=material,plant`
        expect(data).to.be.an('object')
    })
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

    describe('Close Incident and Open it again to check Custom logic', () => {
        it(`Should Close the RequestHeader-${draftId}`, async () => {
            const req = await POST(
                `odata/v4/request/RequestHeader(ID=${requestHeaderId},IsActiveEntity=true)/buyer.portal.direct.request.draftEdit`,
                {}
            )
            expect(req.status).to.equal(201)

        })

        it('- Delete the Draft', async () => {
            const response = await DELETE(`odata/v4/request/RequestHeader(ID=${draftId},IsActiveEntity=false)`
            )
            expect(response.status).to.eql(204)
        })

        // it('- Delete the RequestHeader', async () => {
        //     const response = await DELETE(`odata/v4/request/RequestHeader(ID=${requestHeaderId},IsActiveEntity=true)`)
        //     expect(response.status).to.eql(204)
        // })
    })
})