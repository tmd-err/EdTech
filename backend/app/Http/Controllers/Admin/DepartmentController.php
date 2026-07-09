<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        return response()->json(Department::orderBy('name')->get(), 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:departments,name'],
        ]);

        $department = Department::create($validated);

        return response()->json([
            'message' => 'Filière created successfully!',
            'department' => $department
        ], 201);
    }

    public function update(Request $request, Department $department)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:departments,name,' . $department->id],
        ]);

        $department->update($validated);

        return response()->json([
            'message' => 'Filière updated successfully!',
            'department' => $department
        ], 200);
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return response()->json(['message' => 'Filière deleted successfully!'], 200);
    }
}
