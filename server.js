const { SMTPServer } = require("smtp-server");
const { simpleParser } = require("mailparser");
const fs = require("fs");
const path = require("path");

// Create a directory to store received emails
const emailsDir = path.join(__dirname, 'emails');
if (!fs.existsSync(emailsDir)) {
    fs.mkdirSync(emailsDir);
}

const server = new SMTPServer({
    // Disable STARTTLS to keep it simple initially (requires certs otherwise)
    secure: false,
    disabledCommands: ['AUTH', 'STARTTLS'], // Disable AUTH and STARTTLS for basic receiving
    
    // Handle incoming connections (optional, good for logging)
    onConnect(session, callback) {
        console.log(`[CONNECT] Connection from ${session.remoteAddress}`);
        return callback();
    },

    // Handle the MAIL FROM command
    onMailFrom(address, session, callback) {
        console.log(`[MAIL FROM] ${address.address}`);
        return callback(); // Accept
    },

    // Handle the RCPT TO command
    onRcptTo(address, session, callback) {
        console.log(`[RCPT TO] ${address.address}`);
        // You can add logic here to reject emails not addressed to @rishurajput.com
        if (!address.address.endsWith('@rishurajput.com')) {
            console.log(`[REJECT] Recipient domain is not @rishurajput.com: ${address.address}`);
            return callback(new Error("We only accept emails for @rishurajput.com"));
        }
        return callback(); // Accept
    },

    // Handle the actual email data
    onData(stream, session, callback) {
        let rawEmail = '';
        
        stream.on('data', (chunk) => {
            rawEmail += chunk;
        });

        stream.on('end', () => {
            // Parse the raw email using mailparser
            simpleParser(rawEmail, {}, (err, parsed) => {
                if (err) {
                    console.error("[ERROR] Failed to parse email:", err);
                } else {
                    console.log("\n=========================================");
                    console.log("📩 NEW EMAIL RECEIVED!");
                    console.log(`From:    ${parsed.from?.text}`);
                    console.log(`To:      ${parsed.to?.text}`);
                    console.log(`Subject: ${parsed.subject}`);
                    console.log("=========================================\n");
                    console.log(parsed.text || "No text body available.");
                    console.log("=========================================\n");

                    // Save email to disk as a JSON file
                    const filename = `email_${Date.now()}.json`;
                    const filepath = path.join(emailsDir, filename);
                    
                    const emailData = {
                        receivedAt: new Date().toISOString(),
                        from: parsed.from?.text,
                        to: parsed.to?.text,
                        subject: parsed.subject,
                        date: parsed.date,
                        text: parsed.text,
                        html: parsed.html,
                        messageId: parsed.messageId
                    };
                    
                    fs.writeFileSync(filepath, JSON.stringify(emailData, null, 2));
                    console.log(`[SAVED] Email saved to ${filepath}`);
                }
                
                // Acknowledge that the data was received successfully
                callback();
            });
        });
    }
});

server.on("error", err => {
    console.error("[SERVER ERROR]", err.message);
});

// Start the server on port 25
server.listen(25, "0.0.0.0", () => {
    console.log("=========================================");
    console.log("🚀 Custom SMTP Server is running on port 25");
    console.log("=========================================");
    console.log("Waiting for incoming emails...");
});
