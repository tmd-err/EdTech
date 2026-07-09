<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Account Provisioned</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
        .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 32px; rounded-xl: 12px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        h1 { font-size: 20px; font-weight: 800; tracking-tight: -0.025em; margin-bottom: 8px; color: #0f172a; }
        p { font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 24px; }
        .credentials-card { background: #f1f5f9; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
        .label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; display: block; margin-bottom: 4px; }
        .value { font-size: 14px; font-weight: 600; color: #0f172a; font-family: monospace; margin-bottom: 12px; display: block; }
        .value-last { margin-bottom: 0; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: capitalize; border: 1px solid; }
        .badge-teacher { background-color: #f3e8ff; color: #6b21a8; border-color: #e9d5ff; }
        .badge-student { background-color: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; }
        .btn { display: inline-block; width: 100%; text-align: center; background: #0f172a; color: #ffffff !important; font-size: 13px; font-weight: 600; padding: 12px 0; border-radius: 8px; text-decoration: none; transition: background 0.2s; }
        .footer { font-size: 11px; color: #94a3b8; text-align: center; margin-top: 24px; }
    </style>
</head>
<body>

<div class="container">
    <h1>Welcome, {{ $user->name }}</h1>
    <p>An administrator has provisioned your academic profile clearance on our server. Below are your access authentication metrics:</p>

    <div class="credentials-card">
        <span class="label">Assigned Security Clearance</span>
        <span class="value">
            <span class="badge {{ $user->role === 'teacher' ? 'badge-teacher' : 'badge-student' }}">
                {{ $user->role }}
            </span>
        </span>

        <span class="label">Email Identity</span>
        <span class="value">{{ $user->email }}</span>

        <span class="label">Secure Entry Password</span>
        <span class="value value-last">{{ $password }}</span>
    </div>

    <p style="font-size: 12px; color: #f43f5e; font-weight: 500;">* Crucial Security Notice: For maximum defense integrity, please sign in and alter this initial password immediately inside your profile preferences.</p>

    <a href="{{ config('app.frontend_url') ?? url('/login') }}" class="btn">Sign In to Dashboard</a>
    
    <div class="footer">
        Automated Security Dispatch. Please do not reply directly to this mail grid.
    </div>
</div>

</body>
</html>