require("dotenv/config");
const { betterAuth } = require("better-auth");
const { prismaAdapter } = require("better-auth/adapters/prisma");
const { toNodeHandler } = require("better-auth/node");
const { sendEmail } = require("../services/email.service");
const { phoneNumberSchema } = require("../validations/user.schema");
const prisma = require("./db");

const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

const auth = betterAuth({
    baseURL: process.env.BASE_URL || "http://localhost:5000/api/auth",
    database: prismaAdapter(prisma, {
        provider: "mysql",
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false, // Set to true if verification is strictly required before login
        autoSignIn: true, // Auto sign in after registration
        sendResetPassword: async ({ user, token }, request) => {
            await sendEmail({
                to: user.email,
                subject: "Reset Your Password - App Name",
                text: `Reset your password by clicking here: ${clientUrl}/reset-password?token=${token}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #ffffff;">
                        <h2 style="color: #333333; text-align: center;">Reset Your Password</h2>
                        <p style="color: #666666; font-size: 16px; line-height: 1.5; text-align: center;">
                            You have requested to reset your password. Click the button below to proceed.
                        </p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${clientUrl}/reset-password?token=${token}" target="_blank" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px; display: inline-block;">
                                Reset Password
                            </a>
                        </div>
                        <p style="color: #999999; font-size: 14px; text-align: center;">
                            If you didn't request this, please ignore this email. The link will expire shortly.
                        </p>
                        <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
                        <p style="color: #bbbbbb; font-size: 12px; text-align: center;">
                            &copy; ${new Date().getFullYear()} App Name. All rights reserved.
                        </p>
                    </div>
                `
            });
        },
        onPasswordReset: async ({ user }, request) => {
            console.log("Password reset requested for user:", user.email);
        }
    },
    trustedOrigins: [clientUrl],
    secret: process.env.BETTER_AUTH_SECRET,
    user: {
        // Map extra fields - now flattened for MySQL
        additionalFields: {
            phoneNumber: {
                type: "string",
                required: false
            },
            role: {
                type: "string",
                defaultValue: "user"
            },
            subscriptionTier: {
                type: "string",
                defaultValue: "free"
            },
            subscriptionStatus: {
                type: "string",
                defaultValue: "active"
            },
            subscriptionStartDate: {
                type: "date",
                defaultValue: new Date()
            },
            subscriptionExpiryDate: {
                type: "date",
                required: false
            }
        }
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    // Validate phoneNumber if provided
                    if (user.phoneNumber) {
                        const result = phoneNumberSchema.safeParse(user.phoneNumber);

                        if (!result.success) {
                            const errorMessage = result.error.issues[0]?.message || "Invalid phone number format";
                            throw new Error(errorMessage);
                        }
                    }
                    return { data: user };
                }
            }
        }
    },
    advanced: {
        database: {
            generateId: () => crypto.randomUUID(),
        },
        defaultCookieAttributes: {
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            httpOnly: true,
            // PENTING: Domain harus diset agar cookie bisa dibaca oleh subdomain (api.) dan root domain (www./client)
            // Jika access dari localhost, jangan set domain (atau set undefined)
            domain: process.env.NODE_ENV === "production" ? ".onthetok.id" : undefined
        }
    }
});

const authHandler = toNodeHandler(auth);

module.exports = { auth, authHandler };
