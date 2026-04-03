
const axios = require('axios');
const cds = require('@sap/cds')

// Configuration
const config = {
    baseURL: 'http://localhost:4004/odata/v4/request',
    auth: {
        username: 'admin',
        password: 'admin'
    }
};

// Create axios instance with common configuration
const api = axios.create(config);

let requestHeaderID = '2aea85b9-a97f-4508-87dd-1efe86fcf29d'


// Helper function for API calls
async function apiCall(method, url, data = {}) {
    try {
        const response = await api[method](url, data);
        console.log(`${method.toUpperCase()} ${url} - Status: ${response.status}`);
        return response.data;
    } catch (error) {
        console.error(`Error in ${method.toUpperCase()} ${url}:`, error.response ? error.response.data : error.message);
        throw error;
    }
}


async function deactivateDraftRequestHeader() {
    const url = `/RequestHeader(ID=${requestHeaderID},IsActiveEntity=false)/buyer.portal.direct.request.draftActivate`;
    return await apiCall('post', url);
}

async function activateDraftRequestHeader() {
    const url = `/RequestHeader(ID=${requestHeaderID},IsActiveEntity=true)/buyer.portal.direct.request.draftEdit`;
    return await apiCall('post', url);
}

async function changeRequestHeaderData(data) {
    const url = `/RequestHeader(ID=${requestHeaderID},IsActiveEntity=false)`;
    return await apiCall('patch', url, data);
}

async function changeItemData(requestHeaderID, data) {
    const url = `/RequestHeader(ID=${requestHeaderID},IsActiveEntity=false)/_Items(ID=2aea85b9-a97f-4508-87dd-1efe86fcf29f,IsActiveEntity=true)`;
    return await apiCall('patch', url, data);
}


async function rejectRequestHeader() {
    await activateDraftRequestHeader();
    // await changeItemData(requestHeaderID, {
    //     Quantity: 20
    // })
    await changeRequestHeaderData({ StatusCode_Code: "A" });
    await deactivateDraftRequestHeader();
    await activateDraftRequestHeader();
    await changeRequestHeaderData({ StatusCode_Code: "R" });
    await deactivateDraftRequestHeader()
}

// Execute the function
rejectRequestHeader();