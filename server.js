const express = require("express");
const { WebcastPushConnection } = require("tiktok-live-connector");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

let sessions = {};
let events = {};

app.post("/connect", async (req, res) => {

    const username = req.body.username;

    if (!username) {
        return res.json({
            success: false,
            message: "No username"
        });
    }

    try {

        if (sessions[username]) {
            return res.json({
                success: true,
                message: "Already connected"
            });
        }

        const tiktok = new WebcastPushConnection(username, {

    processInitialData: false,
    enableExtendedGiftInfo: true,

    sessionId: process.env.SESSION_ID

});

        await tiktok.connect();

        sessions[username] = tiktok;
        events[username] = [];

        console.log("CONNECTED:", username);

        tiktok.on("gift", data => {

            const gift = data.giftName.toLowerCase();

            console.log(username, "gift:", gift);

            let eventType = null;

            if (gift.includes("rose")) {
                eventType = "flower";
            }
            else if (gift.includes("gorengan")) {
                eventType = "gorengan";
            }
            else if (gift.includes("gopopular")) {
                eventType = "gopopular";
            }

            if (eventType) {
                events[username].push({
                    type: eventType,
                    sender: data.uniqueId
                });
            }

        });

        tiktok.on("follow", data => {

            events[username].push({
                type: "follow",
                sender: data.uniqueId
            });

        });

        tiktok.on("subscribe", data => {

            events[username].push({
                type: "fanclub",
                sender: data.uniqueId
            });

        });

        res.json({
            success: true,
            message: "Connected"
        });

    } catch(err) {

        console.log(err);

        res.json({
            success: false,
            error: err.toString()
        });

    }

});

app.get("/events/:username", (req, res) => {

    const username = req.params.username;

    if (!events[username]) {
        return res.json([]);
    }

    const data = [...events[username]];

    events[username] = [];

    res.json(data);

});

app.listen(PORT, () => {
    console.log("SERVER RUNNING");
});
