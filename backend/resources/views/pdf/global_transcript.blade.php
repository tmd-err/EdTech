<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Grade Report - {{ $user->name }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; font-size: 14px; }
        .header { text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; margin-bottom: 30px; }
        .header h1 { margin: 0; color: #4f46e5; font-size: 24px; text-transform: uppercase; }
        .header p { margin: 5px 0 0 0; color: #666; font-size: 12px; }
        .student-info { margin-bottom: 30px; padding: 15px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 5px; }
        .student-info p { margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
        th { background-color: #4f46e5; color: white; text-align: left; padding: 10px; font-weight: bold; }
        td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
        tr:nth-child(even) { background-color: #f8fafc; }
        .status-passed { color: #16a34a; font-weight: bold; }
        .status-failed { color: #dc2626; font-weight: bold; }
        .footer { position: fixed; bottom: -30px; left: 0px; right: 0px; height: 50px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
    </style>
</head>
<body>

    <div class="header">
        <img src="{{ public_path('images/logo.png') }}" alt="EdTech Logo" style="height: 50px; margin-bottom: 10px;">
        <h1>EdTech Academic Platform</h1>
        <p>Official grade report generated on {{ $date }}</p>
    </div>

    <div class="student-info">
        <p><strong>Student :</strong> {{ $user->name }}</p>
        <p><strong>Email :</strong> {{ $user->email }}</p>
        <p><strong>Level :</strong> <span style="text-transform: uppercase;">{{ $user->level }}</span></p>
    </div>

    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Total</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($attempts as $attempt)
                @php
                    $isPassed = $attempt->score >= ($attempt->exam->passing_score ?? 10);
                @endphp
                <tr>
                    <td>{{ $attempt->submitted_at ? $attempt->submitted_at->format('d/m/Y') : '-' }}</td>
                    <td><strong>{{ $attempt->exam->title ?? 'Unknown Exam' }}</strong></td>
                    <td style="font-weight: bold; text-align: center;">{{ $attempt->score }}</td>
                    <td style="text-align: center;">{{ $attempt->exam->total_score ?? '-' }}</td>
                    <td class="{{ $isPassed ? 'status-passed' : 'status-failed' }}">
                        {{ $isPassed ? 'Passed' : 'Failed' }}
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Electronically generated document. Does not require a physical signature.
    </div>

</body>
</html>