<?php

namespace App\Http\Controllers;

use App\Models\Attempt;
use App\Models\Exam;
use App\Models\Question;
use App\Models\Choice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Smalot\PdfParser\Parser;

class AIController extends Controller
{
    /**
     * Generate questions for an exam based on a topic.
     */
    public function generateQuestions(Request $request, Exam $exam): JsonResponse
    {
        // Add policy checks if needed, e.g., $this->authorize('update', $exam);

        $request->validate([
            'topic' => 'nullable|string|max:255',
            'count' => 'integer|min:1|max:20',
            'choice_count' => 'integer|min:2|max:6',
            'document' => 'nullable|file|mimes:pdf,txt|max:5120', // 5MB max
            'question_types' => 'nullable|array',
            'question_types.*' => 'in:mcq,true_false'
        ]);

        $topic = $request->input('topic', 'Unspecified topic');
        $count = $request->input('count', 5);
        $choiceCount = $request->input('choice_count', 4);
        $questionTypes = $request->input('question_types', ['mcq', 'true_false']);
        
        if (empty($questionTypes)) {
            $questionTypes = ['mcq', 'true_false'];
        }

        $documentText = '';
        if ($request->hasFile('document')) {
            $file = $request->file('document');
            try {
                if ($file->getClientOriginalExtension() === 'pdf') {
                    $parser = new Parser();
                    $pdf = $parser->parseFile($file->getRealPath());
                    $documentText = $pdf->getText();
                } else {
                    $documentText = file_get_contents($file->getRealPath());
                }
                
                // Limit extracted text to prevent exceeding token limits
                $documentText = substr($documentText, 0, 15000); 
            } catch (\Exception $e) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Impossible de lire le fichier: ' . $e->getMessage(),
                ], 400);
            }
        }

        if (empty(trim($topic)) && empty(trim($documentText))) {
            return response()->json([
                'status' => 'error',
                'message' => 'Veuillez fournir un sujet ou un document.',
            ], 400);
        }

        $hfToken = env('HUGGINGFACE_TOKEN');

        // MOCK RESPONSE FALLBACK
        if (empty($hfToken)) {
            for ($i = 1; $i <= $count; $i++) {
                $q = $exam->questions()->create([
                    'content' => "AI Generated Question on: {$topic} " . ($documentText ? "(Based on document)" : "") . " ({$i})",
                    'type' => $questionTypes[0],
                    'points' => 1,
                    'multiple_choices' => false,
                ]);
                $choices = [];
                if ($questionTypes[0] === 'true_false') {
                    $choices[] = ['content' => 'Vrai', 'is_correct' => true];
                    $choices[] = ['content' => 'Faux', 'is_correct' => false];
                } else {
                    $choices[] = ['content' => 'Correct generated answer', 'is_correct' => true];
                    for ($c = 1; $c < $choiceCount; $c++) {
                        $choices[] = ['content' => 'Wrong answer ' . chr(64 + $c), 'is_correct' => false];
                    }
                }
                $q->choices()->createMany($choices);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'MOCK: Questions générées et ajoutées avec succès.',
            ]);
        }

        $typesRequested = implode(' and ', array_map(function($t) {
            return $t === 'mcq' ? 'multiple-choice questions' : 'true/false questions';
        }, $questionTypes));

        // SYSTEM PROMPT ADJUSTED FOR LLAMA JSON RELIABILITY
        $systemPrompt = "You are an expert teacher. Generate a strict JSON array of exactly {$count} questions about '{$topic}'. The questions should be {$typesRequested}. Each question must have 'content' (string), 'type' (string, either 'mcq' or 'true_false'), 'points' (integer, usually 1), and 'choices' (an array of exactly {$choiceCount} objects for 'mcq' OR exactly 2 objects ('Vrai' and 'Faux') for 'true_false', each with 'content' (string) and 'is_correct' (boolean, exactly one true)). Return ONLY the raw JSON array. Do not include markdown wraps like ```json or any introductory text.";
        
        $userPrompt = "Generate {$count} questions on the topic: {$topic}.";
        if ($documentText) {
            $userPrompt .= "\n\nBase your questions STRICTLY on the following document content:\n\n---\n{$documentText}\n---";
        }

        try {
            // Cleaned Serverless Inference Routing URL
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $hfToken,
                'Content-Type' => 'application/json',
            ])->post('https://router.huggingface.co/v1/chat/completions', [
                'model' => 'meta-llama/Llama-3.3-70B-Instruct',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt]
                ],
                'temperature' => 0.1, // Lowered temperature to enforce strict JSON formatting
                'max_tokens' => 4000,
            ]);

            if ($response->failed()) {
                throw new \Exception('Hugging Face API request failed: ' . $response->body());
            }

            $content = $response->json('choices.0.message.content');
            $content = trim($content);

            // Clean markdown blocks if the model ignores system parameters and returns them anyway
            if (str_starts_with($content, '```json')) {
                $content = preg_replace('/^```json\s*/', '', $content);
                $content = preg_replace('/```$/', '', $content);
            } elseif (str_starts_with($content, '```')) {
                $content = preg_replace('/^```\s*/', '', $content);
                $content = preg_replace('/```$/', '', $content);
            }
            
            $questionsData = json_decode(trim($content), true);

            if (!is_array($questionsData)) {
                Log::error('Malformed content returned from Llama: ' . $content);
                throw new \Exception('Invalid JSON format received from AI.');
            }

            foreach ($questionsData as $qData) {
                $qType = isset($qData['type']) && in_array($qData['type'], ['mcq', 'true_false']) ? $qData['type'] : 'mcq';
                
                $q = $exam->questions()->create([
                    'content' => $qData['content'] ?? 'Question sans titre',
                    'type' => $qType,
                    'points' => $qData['points'] ?? 1,
                    'multiple_choices' => false,
                ]);

                if (isset($qData['choices']) && is_array($qData['choices'])) {
                    foreach ($qData['choices'] as $cData) {
                        $q->choices()->create([
                            'content' => $cData['content'] ?? 'Choix',
                            'is_correct' => $cData['is_correct'] ?? false,
                        ]);
                    }
                }
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Questions générées et ajoutées avec succès.',
            ]);

        } catch (\Exception $e) {
            Log::error('AI Question Generation Error: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Erreur lors de la génération des questions : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Generate an explanation for why a student's answer was incorrect.
     */
    public function generateFeedback(Request $request, Attempt $attempt, Question $question): JsonResponse
    {
        // Add policy checks if needed, e.g., $this->authorize('view', $attempt);

        $request->validate([
            'student_choice_id' => 'nullable|integer',
        ]);

        $studentChoiceId = $request->input('student_choice_id');
        
        $question->load('choices');
        $correctChoice = $question->choices->firstWhere('is_correct', true);
        $studentChoice = $studentChoiceId ? $question->choices->firstWhere('id', $studentChoiceId) : null;

        $hfToken = env('HUGGINGFACE_TOKEN');

        if (empty($hfToken)) {
            return response()->json([
                'status' => 'success',
                'feedback' => "MOCK: L'IA analyse votre réponse... Vous avez répondu '" . ($studentChoice->content ?? 'rien') . "' alors que la bonne réponse était '" . ($correctChoice->content ?? 'inconnue') . "'. N'oubliez pas de réviser vos concepts de base !",
            ]);
        }

        $studentAnswerText = $studentChoice ? $studentChoice->content : "L'étudiant n'a pas répondu.";
        $correctAnswerText = $correctChoice ? $correctChoice->content : "Non définie";

        $prompt = "Un étudiant a répondu incorrectement à une question d'examen.
Question : {$question->content}
Réponse de l'étudiant : {$studentAnswerText}
Bonne réponse : {$correctAnswerText}
Sujet de l'examen : {$attempt->exam->subject->name}

En tant que tuteur expert et bienveillant, donne une courte explication éducative (2 à 3 phrases) en français pour expliquer pourquoi la réponse de l'étudiant est incorrecte et pourquoi la bonne réponse est correcte. Ne sois pas trop dur, encourage-le.";

        try {
            // Cleaned Serverless Inference Routing URL
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $hfToken,
                'Content-Type' => 'application/json',
            ])->post('https://router.huggingface.co/v1/chat/completions', [
                'model' => 'meta-llama/Llama-3.3-70B-Instruct',
                'messages' => [
                    ['role' => 'user', 'content' => $prompt]
                ],
                'temperature' => 0.7,
                'max_tokens' => 500,
            ]);

            if ($response->failed()) {
                throw new \Exception('Hugging Face API request failed: ' . $response->body());
            }

            $feedback = $response->json('choices.0.message.content');

            return response()->json([
                'status' => 'success',
                'feedback' => trim($feedback),
            ]);

        } catch (\Exception $e) {
            Log::error('AI Feedback Generation Error: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Impossible de générer le feedback.',
            ], 500);
        }
    }
}