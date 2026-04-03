
const renumberItems = async (entity, requestHeaderID) => {
    const items = await SELECT.from(entity.drafts).where({ requestHeaderID })
    if (!items.length) {
        return
    }
    items.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    let currentNumberValue = 10;

    for (const item of items) {
        item.ReqItemNoInt = currentNumberValue
        item.ReqItemNo = currentNumberValue.toString();
        await UPDATE(entity.drafts, item.ID).with({ ReqItemNo: item.ReqItemNo, ReqItemNoInt: item.ReqItemNoInt }).then(() => {
        })
        currentNumberValue += 10;
    }

}

module.exports = { renumberItems }