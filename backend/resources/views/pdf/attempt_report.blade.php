<!DOCTYPE html>
<html lang="en">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Exam Report - {{ $attempt->exam->title }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; font-size: 14px; line-height: 1.5; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 30px; }
        .header h1 { margin: 0; font-size: 22px; color: #111; }
        .header p { margin: 5px 0 0 0; color: #666; font-size: 13px; }
        
        .score-box { text-align: center; margin: 30px 0; padding: 20px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; }
        .score-title { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 5px; }
        .score-value { font-size: 36px; font-weight: bold; color: #4f46e5; margin: 0; }
        
        .question-block { page-break-inside: avoid; border: 1px solid #e2e8f0; margin-bottom: 20px; padding: 15px; border-radius: 5px; background-color: #fff; }
        .question-title { font-weight: bold; margin-top: 0; margin-bottom: 10px; color: #1e293b; }
        
        .answer-correct { background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 10px; margin-top: 10px; }
        .answer-incorrect { background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 10px; margin-top: 10px; }
        
        .correct-correction { background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 10px; margin-top: 10px; font-size: 13px; }
        
        .label { font-size: 11px; text-transform: uppercase; font-weight: bold; color: #64748b; display: block; margin-bottom: 3px; }
        .footer { position: fixed; bottom: -30px; left: 0px; right: 0px; height: 50px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
    </style>
</head>
<body>

    <div class="header">
        <h1>{{ $attempt->exam->title }}</h1>
        <p>Candidate : <strong>{{ $user->name }}</strong> | Submitted on : {{ $attempt->submitted_at ? $attempt->submitted_at->format('m/d/Y \a\t H:i') : '-' }}</p>
    </div>

    <div class="score-box">
        <div class="score-title">Final Score Obtained</div>
        <p class="score-value">{{ $attempt->score }} / {{ $attempt->exam->total_score ?? '-' }}</p>
    </div>

    <h3 style="border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 20px;">Response Details</h3>

    @foreach($attempt->answers as $index => $answer)
        @php
            $studentChoice = $answer->question->choices->where('id', $answer->choice_id)->first();
            $correctChoice = $answer->question->choices->where('is_correct', true)->first();
            $isCorrect = $studentChoice ? $studentChoice->is_correct : false;
        @endphp

        <div class="question-block">
            <p class="question-title">Q{{ $index + 1 }}. {{ $answer->question->content }}</p>
            
            <div class="{{ $isCorrect ? 'answer-correct' : 'answer-incorrect' }}">
                <span class="label">Your answer</span>
                <span style="font-weight: bold; color: {{ $isCorrect ? '#047857' : '#b91c1c' }};">
                    {{ $studentChoice ? $studentChoice->content : 'No answer provided' }}
                </span>
            </div>

            @if(!$isCorrect && $correctChoice)
                <div class="correct-correction">
                    <span class="label">The correct answer was</span>
                    <span style="font-weight: bold; color: #1e3a8a;">{{ $correctChoice->content }}</span>
                </div>
            @endif
        </div>
    @endforeach

    <div class="footer">
        EdTech Platform - Correction report generated on {{ $date }}
    </div>

</body>
</html>