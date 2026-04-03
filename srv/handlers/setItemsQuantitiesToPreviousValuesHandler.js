async function getPreviousChangedValues(req, ChangeView) {

    const requestHeaderChanges = await SELECT.from(ChangeView)
    const rejectTime = (requestHeaderChanges.filter(change => change.valueChangedTo === "R"))[0].createdAt




    // Step 1: Filter changes for Quantity before reject time
    const quantityChanges = requestHeaderChanges.filter(change => {
        return change.attribute === "Quantity" && change.entityKey === req.ID && new Date(change.createdAt) <= new Date(rejectTime)
    });

    // Step 2: Group by serviceEntityPath
    const groupedChanges = quantityChanges.reduce((acc, change) => {
        if (!acc[change.serviceEntityPath]) {
            acc[change.serviceEntityPath] = [];
        }
        acc[change.serviceEntityPath].push(change);
        return acc;
    }, {});

    // Step 3: Select the most recent record for each serviceEntityPath
    const result = Object.values(groupedChanges).map(changes => {
        return changes.reduce((mostRecent, current) => {
            return new Date(current.createdAt) > new Date(mostRecent.createdAt) ? current : mostRecent;
        });
    });

    // Step 4: Process the result to extract required information
    const previousChangedValues = result.map(({ valueChangedFrom, keys }) => {
        function extractIDValue(keys) {
            const idPrefix = "ID=";
            const startIndex = keys.indexOf(idPrefix);

            if (startIndex === -1) {
                return null; // ID not found in the string
            }

            return keys.substring(startIndex + idPrefix.length);
        }

        const ID = extractIDValue(keys)
        return { valueChangedFrom, ID }
    });

    return previousChangedValues;
};

async function updateRequestItems(requestItems, RequestItem, output) {
    for (const item of requestItems) {
        const matchingOutput = output.find(o => o.ID === item.ID);

        if (matchingOutput) {
            const newQuantity = matchingOutput.valueChangedFrom === "" ? 0 : matchingOutput.valueChangedFrom;

            await UPDATE(RequestItem)
                .set({ Quantity: newQuantity })
                .where({ ID: item.ID });
        }
    }
}

async function setItemsQuantitiesToPreviousValues(req, RequestItem, ChangeView) {
    const requestItems = await SELECT.from(RequestItem).where({ requestHeaderID: req.ID })
    const previousChangedValues = await getPreviousChangedValues(req, ChangeView)
    await updateRequestItems(requestItems, RequestItem, previousChangedValues)
}



module.exports = { setItemsQuantitiesToPreviousValues }