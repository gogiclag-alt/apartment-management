using System.Net.Mail;
using System.Net;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace ApartmentManagement.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string to, string subject, string body, bool isHtml = false);
        Task SendLeaseExpiryNotificationAsync(string tenantEmail, string tenantName, int daysLeft, string apartmentName);
        Task SendMaintenanceStatusChangeAsync(string to, string apartmentName, string status);
        Task SendWelcomeEmailAsync(string email, string username);
    }

    public class SmtpEmailService : IEmailService
    {
        private readonly string _host;
        private readonly int _port;
        private readonly bool _enableSsl;
        private readonly string _userName;
        private readonly string _password;
        private readonly string _fromEmail;
        private readonly string _fromName;
        private readonly ILogger<SmtpEmailService> _logger;

        public SmtpEmailService(string host, int port, bool enableSsl, string userName, string password, string fromEmail, string fromName)
        {
            _host = host;
            _port = port;
            _enableSsl = enableSsl;
            _userName = userName;
            _password = password;
            _fromEmail = fromEmail;
            _fromName = fromName;
            _logger = LoggerFactory.Create(builder => builder.AddConsole()).CreateLogger<SmtpEmailService>();
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml = false)
        {
            try
            {
                using var client = new SmtpClient(_host, _port)
                {
                    EnableSsl = _enableSsl,
                    Credentials = new NetworkCredential(_userName, _password)
                };

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(_fromEmail, _fromName),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = isHtml
                };
                mailMessage.To.Add(to);

                await client.SendMailAsync(mailMessage);
                _logger.LogInformation("Email sent to {To}: {Subject}", to, subject);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {To}", to);
                throw;
            }
        }

        public async Task SendLeaseExpiryNotificationAsync(string tenantEmail, string tenantName, int daysLeft, string apartmentName)
        {
            var subject = $"Lease Expiry Notice - {daysLeft} days remaining";
            var body = $@"
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background-color: #f4f4f4; padding: 10px; text-align: center; }}
        .content {{ margin-top: 20px; }}
        .footer {{ margin-top: 30px; font-size: 12px; color: #666; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h2>Apartment Management System</h2>
        </div>
        <div class='content'>
            <p>Dear {tenantName},</p>
            <p>This is a friendly reminder that your lease for apartment <strong>{apartmentName}</strong> will expire in <strong>{daysLeft} days</strong>.</p>
            <p>Please contact us if you wish to renew your lease or discuss any concerns.</p>
            <p>Best regards,<br/>Apartment Management Team</p>
        </div>
        <div class='footer'>
            <p>This is an automated message. Please do not reply directly.</p>
        </div>
    </div>
</body>
</html>";

            await SendEmailAsync(tenantEmail, subject, body, isHtml: true);
        }

        public async Task SendMaintenanceStatusChangeAsync(string to, string apartmentName, string status)
        {
            var subject = $"Maintenance Status Update - {apartmentName}";
            var body = $"The maintenance status for apartment {apartmentName} has been changed to: {status}.\n\nBest regards,\nApartment Management Team";
            await SendEmailAsync(to, subject, body, isHtml: false);
        }

        public async Task SendWelcomeEmailAsync(string email, string username)
        {
            var subject = "Welcome to Apartment Management System";
            var body = $"Welcome, {username}!\n\nYour account has been successfully created in the Apartment Management System.\nYou can now log in and manage your apartment information, view tenant details, and more.\n\nIf you have any questions, please contact the system administrator.\n\nBest regards,\nApartment Management Team";
            await SendEmailAsync(email, subject, body, isHtml: false);
        }
    }
}
