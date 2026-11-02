import mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
  
  /* Mailgen Configuration  */

  const mailGenerator = new mailgen({
    theme: "default",
    product: {
      name: "Example",
      link: "https://www.example.com/",
    },
  });

  /* Create a textual email and html email , the email wil be passed as a param  */

  const emailTextual = mailGenerator.generatePlaintext(options.mailgenTempelate);
  const emailHTML = mailGenerator.generate(options.mailgenTempelate);

  /* Create a Transporter */

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });

  /* Creating the email options*/    
    
  const mail = {
    from: "mail@basecampyy.com",
    to: options.email,
    subject: options.subject,
    text: emailTextual,
    html: emailHTML,
  };

  try {
    await transporter.sendMail(mail); //sending the actual email
  } catch (error) {
    console.log("Failed to send email . Please verify your mailtrap credentials in .env file ")
    console.error("Error : " , error)
  }
};

const emailVerificationMailGenTempelate = (username, verificationUrl) => {
  return {
    body: {
      name: username,
      intro: "Welcome to the app , we are happy that you decided to join us !",
      action: {
        instructions:
          "To verify , your account please click on the link below.",
        button: {
          color: "#22BC66", // Optional action button color
          text: "Confirm your account",
          link: verificationUrl,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email, we'd love to help.",
    },
  };
};

const passwordResetMailGenTempelate = (username, passwordResetUrl) => {
  return {
    body: {
      name: username,
      intro: "We recieved a request to reset your password !",
      action: {
        instructions:
          "To reset your password , please click on the link below ",
        button: {
          color: "#22BC66", // Optional action button color
          text: "Reset your password ",
          link: passwordResetUrl,
        },
      },
      outro: "Not you ? Please report to us ! ",
    },
  };
};

export { emailVerificationMailGenTempelate, passwordResetMailGenTempelate , sendEmail };
