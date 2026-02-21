const cron = require('node-cron');
const prisma = require('./config/db');
const taskRepository = require('./repositories/task.repository');
const { sendEmail } = require('./services/email.service');

/**
 * Subscription Expiry Checker
 * Runs at midnight every day.
 * Downgrades Pro users whose subscription has expired.
 */
const subscriptionExpiryJob = cron.schedule(
    '0 0 * * *',
    async () => {
        try {
            const result = await prisma.user.updateMany({
                where: {
                    subscriptionTier: 'pro',
                    subscriptionExpiryDate: { lt: new Date() },
                },
                data: { subscriptionTier: 'free', subscriptionStatus: 'active' },
            });
            if (result.count > 0) {
                console.log(`[CRON] Downgraded ${result.count} expired Pro subscriber(s) to Free`);
            }
        } catch (error) {
            console.error('[CRON] Subscription expiry job failed:', error.message);
        }
    },
    { scheduled: false }
);

/**
 * Due Date Reminder
 * Runs at 07:00 every day.
 * Sends reminder email for tasks due within the next 24 hours.
 */
const dueDateReminderJob = cron.schedule(
    '0 7 * * *',
    async () => {
        try {
            const from = new Date();
            const to = new Date(Date.now() + 24 * 60 * 60 * 1000);
            const tasks = await taskRepository.findDueSoon(from, to);

            if (tasks.length === 0) return;

            const sentIds = [];

            for (const task of tasks) {
                const recipient = task.assignee;
                if (!recipient?.email) continue;

                await sendEmail({
                    to: recipient.email,
                    subject: `⏰ Task Due Soon: "${task.title}" — ${task.project.name}`,
                    text: `Your task "${task.title}" in project "${task.project.name}" is due within 24 hours.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                            <h2 style="color: #6366f1;">⏰ Task Due Soon</h2>
                            <p>Your task is due within the next <strong>24 hours</strong>.</p>
                            <table style="width:100%; border-collapse:collapse; margin: 16px 0; font-size: 14px;">
                                <tr><td style="padding:8px; color:#666; width:120px;">Project</td><td style="padding:8px; font-weight:bold;">${task.project.name}</td></tr>
                                <tr style="background:#f9f9f9"><td style="padding:8px; color:#666;">Task</td><td style="padding:8px; font-weight:bold;">${task.title}</td></tr>
                                <tr><td style="padding:8px; color:#666;">Priority</td><td style="padding:8px;">${task.priority}</td></tr>
                                <tr style="background:#f9f9f9"><td style="padding:8px; color:#666;">Due Date</td><td style="padding:8px;">${new Date(task.dueDate).toLocaleString()}</td></tr>
                            </table>
                            <p style="color:#999; font-size:12px;">You received this because you are assigned to this task.</p>
                        </div>
                    `,
                });

                sentIds.push(task.id);
            }

            if (sentIds.length > 0) {
                await taskRepository.markReminderSent(sentIds);
                console.log(`[CRON] Sent ${sentIds.length} due date reminder(s)`);
            }
        } catch (error) {
            console.error('[CRON] Due date reminder job failed:', error.message);
        }
    },
    { scheduled: false }
);

/** Start all cron jobs */
const startCronJobs = () => {
    subscriptionExpiryJob.start();
    dueDateReminderJob.start();
    console.log('[CRON] Jobs started: subscription-expiry (00:00), due-date-reminder (07:00)');
};

module.exports = { startCronJobs };
