
const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Email configuration is missing");
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD
        }
    });

    // Verify Gmail connection
    await transporter.verify();

    console.log("Gmail SMTP connection successful.");

    // Send email
    const info = await transporter.sendMail({
        from: `"Marvel Fitness" <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html
    });

    console.log("Email sent successfully:", info.messageId);

    return info;
};

module.exports = sendEmail;
