# Custom SMTP Server

This is a lightweight Node.js SMTP server built to receive emails for your domain.

## Prerequisites

1. **Node.js**: Ensure Node.js is installed on your EC2 instance (v16+ recommended).
2. **Port 25 Unblocked**: AWS EC2 blocks outbound (and sometimes inbound) port 25 traffic by default. Make sure:
   - Your EC2 Security Group allows inbound TCP traffic on port 25 from `0.0.0.0/0`.
   - You have requested AWS Support to remove the port 25 limitation on your EC2 instance.

## Deployment on EC2

1. Copy this folder (`mailserver`) to your EC2 instance.
2. SSH into your EC2 instance and navigate to the directory:
   ```bash
   cd mailserver
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Since binding to port 25 requires root privileges, you can run the server using `sudo` or set up a process manager like `pm2`.

### Running with PM2 (Recommended)

PM2 will keep your server running in the background and restart it if it crashes.

1. Install PM2 globally:
   ```bash
   sudo npm install -g pm2
   ```
2. Start the server (needs root to bind to port 25):
   ```bash
   sudo pm2 start server.js --name "smtp-server"
   ```
3. Check the logs to see incoming emails:
   ```bash
   sudo pm2 logs smtp-server
   ```
4. Make PM2 start on boot:
   ```bash
   sudo pm2 startup
   sudo pm2 save
   ```

## How It Works

- The server listens on port 25.
- It accepts any email where the recipient (`RCPT TO`) ends with `@rishurajput.com`.
- It parses the email into a readable format (extracting sender, subject, text, HTML).
- It logs the email details to the console (viewable in `pm2 logs`).
- It saves the full parsed email as a `.json` file in the `emails/` directory.

## Testing

Once the server is running and your DNS (MX record pointing to `mail.rishurajput.com`) is fully propagated, try sending an email from your Gmail or Yahoo account to:
`test@rishurajput.com`

Then check the server logs or the `emails/` directory to verify it was received.
