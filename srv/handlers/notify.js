const { executeHttpRequest } = require("@sap-cloud-sdk/http-client");
const { getDestination, buildHeadersForDestination } = require("@sap-cloud-sdk/connectivity");
let sPriority = '';

const sendNotification = async (statusCode, data) => {
    let notificationServiceDestination
    let csrfHeaders
    let sSuccessMessage = '';
    let sRequestNumber = data.RequestNo;
    let sId = data.ID;

    if (statusCode === '200') {
        sSuccessMessage = 'was successfuly created';  // Fixed typo
    } else if (statusCode === '500') {
        sSuccessMessage = 'creation has failed';
    }

    const notificationType = {
        NotificationTypeKey: "NotificationTemplatev5",
        NotificationTypeVersion: "0.5",
        Templates: [
            {
                Language: "en",
                TemplatePublic: "Request Header creation",
                TemplateSensitive: "Request Header {{request_number}} {{success_message}}!",
                TemplateGrouped: "You have {{_group_count}} new request header(s) to check",
                TemplateLanguage: "Mustache",
                Subtitle: "{{subtitle}}",
                Description: "Request Header notification",
                EmailSubject: "There is a Request Header",
                EmailText: "This is a Request Header. It needs your attention",
                EmailHtml: "&lt;html&gt;&lt;body&gt;&lt;p&gt;This is a Request Header. It needs your attention&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;",
            }
        ],
        Actions: [
            {
                ActionId: "AcceptLRActionKey",
                Language: "en",
                ActionText: "Accept",
                GroupActionText: "Accept All",
                Nature: "POSITIVE",
            },
            {
                ActionId: "RejectLRActionKey",
                Language: "en",
                ActionText: "Reject",
                GroupActionText: "Reject All",
                Nature: "NEGATIVE",
            }
        ],
        DeliveryChannels: [
            {
                Type: "MAIL",
                Enabled: true
            }
        ]
    };


    try {
        notificationServiceDestination = await getDestination({ destinationName: "SAP_Notifications" });
        csrfHeaders = await buildHeadersForDestination(notificationServiceDestination, { url: "v2/NotificationType.svc" });
        // get existing notification types
        const response = await executeHttpRequest(notificationServiceDestination, {
            url: "v2/NotificationType.svc/NotificationTypes",
            method: "get",
            headers: csrfHeaders
        });

        let aExistingNotificationTypes = []
        if (response.data.d.results.length > 0) {
            response.data.d.results.forEach(type => aExistingNotificationTypes.push(type.NotificationTypeKey))
            // if there is an exisitng notification type, don't post another
            if (aExistingNotificationTypes.length > 0) {
                console.log("Only one notification typeper app")
            } else {
                const response = await executeHttpRequest(notificationServiceDestination, {
                    url: "v2/NotificationType.svc/NotificationTypes",
                    method: "post",
                    data: notificationType,
                    headers: csrfHeaders
                });
                console.log("New Notification Type created:", response.data);
            }
        }
    } catch (error) {
        console.log("Error: " + error)
    }


    // notification criticality based on the statusCode
    sPriority = (statusCode === '200') ? 'Low' : 'High';

    // notification content
    let notificationBody = {
        NotificationTypeKey: "NotificationTemplatev5",
        NotificationTypeVersion: "0.5",
        NavigationTargetAction: "manage",
        NavigationTargetObject: "zbuyerportalmanagedrequest",
        Priority: sPriority,
        ProviderId: "",
        ActorId: "",
        ActorType: "",
        ActorDisplayText: "",
        ActorImageURL: "",
        Properties: [
            {
                Key: "request_number",
                Language: "en",
                Value: sRequestNumber,
                Type: "String",
                IsSensitive: true
            },
            {
                Key: "success_message",
                Language: "en",
                Value: sSuccessMessage,
                Type: "String",
                IsSensitive: true
            },
            {
                Key: "subtitle",
                Language: "en",
                Value: "Request for Approval",
                Type: "String",
                IsSensitive: true
            }
        ],
        Recipients: [
            {
                RecipientId: "alexandru.pavel@ust.com"
            }
        ],
        TargetParameters: [
            { Key: "RequestHeader", Value: `https://buyerportalpoc-aeew31u1.launchpad.cfapps.us10.hana.ondemand.com/site?siteId=e718abb0-1ad5-4934-a2aa-5b30abd6d3d5#zbuyerportalmanagedrequest-manage&/RequestHeader(ID=${sId},IsActiveEntity=true)` }
        ]
    };

    // post notification
    try {
        const notificationResponse = await executeHttpRequest(notificationServiceDestination, {
            url: "v2/Notification.svc/Notifications",
            method: "post",
            data: notificationBody,
            headers: csrfHeaders
        });
        console.log("New Notification created:", notificationResponse.data);
    } catch (error) {
        console.error("Error occurred while creating a new notification:", error);
    }

};

module.exports = { sendNotification };
