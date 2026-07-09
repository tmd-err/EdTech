<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Mail\UserPasswordUpdatedMail;
use App\Mail\UserProvisionedMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class UserController extends Controller
{

    public function index(Request $request): JsonResponse
    {
        $users = User::with('department')
            ->when($request->filled('role'), function ($query) use ($request) {
                return $query->where('role', $request->role);
            })
            ->when($request->filled('department_id'), function ($query) use ($request) {
                return $query->where('department_id', $request->integer('department_id'));
            })
            ->when($request->filled('level'), function ($query) use ($request) {
                return $query->where('level', $request->level);
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                return $query->where('status', $request->status);
            })
            ->when($request->filled('q'), function ($query) use ($request) {
                $search = $request->input('q');
                return $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => UserResource::collection($users)
        ], 200);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $rawPassword = $validated['password'];

        $validated['password'] = Hash::make($rawPassword);
        $validated['status'] = 'active';

        if ($validated['role'] === 'teacher') {
            $validated['level'] = null;
        }

        try {
            $user = DB::transaction(function () use ($validated) {
                return User::create($validated);
            });

            Mail::to($user->email)->queue(new UserProvisionedMail($user, $rawPassword));

        } catch (\Exception $e) {
            Log::error('Failsafe monitoring context during system account provisioning: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Critical error executing system user generation transactions.'
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Account provisioned successfully and introductory mail queued.',
            'user'    => (new UserResource($user->load('department')))->resolve()
        ], 201);
    }


    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $validated = $request->validated();
        $passwordChanged = false;
        $rawNewPassword = '';

        if (!empty($validated['password'])) {
            $rawNewPassword = $validated['password'];
            $validated['password'] = Hash::make($rawNewPassword);
            $passwordChanged = true;
        } else {
            unset($validated['password']);
        }

        $targetRole = $validated['role'] ?? $user->role;
        if ($targetRole === 'teacher') {
            $validated['level'] = null;
        }

        try {
            DB::transaction(function () use ($user, $validated) {
                $user->update($validated);
            });

            if ($passwordChanged) {
                Mail::to($user->email)->queue(new UserPasswordUpdatedMail($user, $rawNewPassword));
            }

        } catch (\Exception $e) {
            Log::error('Failsafe monitoring context during system account alteration: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Internal database error committing modifications.'
            ], 500);
        }

        return response()->json([
            'status'  => 'success',
            'message' => $passwordChanged 
                ? 'User registry updated successfully and new password dispatched.' 
                : 'User registry updated successfully.',
            // ⚡ Added ->resolve() here as well
            'user'    => (new UserResource($user->load('department')))->resolve()
        ], 200);
    }


    public function toggleStatus(User $user): JsonResponse
    {
        $user->update([
            'status' => $user->status === 'active' ? 'inactive' : 'active'
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'User status successfully mutated to ' . $user->status . '.',
            'user'    => (new UserResource($user->load('department')))->resolve()
        ], 200);
    }
}