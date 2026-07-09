<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Password Updated</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
        .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 32px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        h1 { font-size: 20px; font-weight: 800; tracking-tight: -0.025em; margin-bottom: 8px; color: #0f172a; }
        p { font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 24px; }
        .credentials-card { background: #fff7ed; padding: 16px; border-radius: 8px; border: 1px solid #fed7aa; margin-bottom: 24px; }
        .label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #c2410c; letter-spacing: 0.05em; display: block; margin-bottom: 4px; }
        .value { font-size: 15px; font-weight: 600; color: #9a3412; font-family: monospace; display: block; }
        .btn { display: inline-block; width: 100%; text-align: center; background: #0f172a; color: #ffffff !important; font-size: 13px; font-weight: 600; padding: 12px 0; border-radius: 8px; text-decoration: none; }
        .footer { font-size: 11px; color: #94a3b8; text-align: center; margin-top: 24px; }
    </style>
</head>
<body>

<div class="container">
    <h1>Hello, {{ $user->name }}</h1>
    <p>This is an automated security notice to inform you that an administrator has updated the authentication parameters for your account.</p>

    <div class="credentials-card">
        <span class="label">Your New Security Password</span>
        <span class="value">{{ $newPassword }}</span>
    </div>

    <p style="font-size: 12px; color: #64748b;">If you did not authorize or expect this password alteration, please get in touch with your technical administration support desk immediately.</p>

    <a href="{{ config('app.frontend_url') ?? url('/login') }}" class="btn">Go to Login Workspace</a>
    
    <div class="footer">
        Automated System Security Notification. Please do not reply to this transmission.
    </div>
</div>

</body>
</html>