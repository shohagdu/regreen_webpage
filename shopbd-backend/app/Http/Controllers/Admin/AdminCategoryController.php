<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminCategoryController extends Controller
{
    public function index()
    {
        return response()->json(['data' => Category::withCount('products')->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'   => 'required|string|max:100|unique:categories',
            'slug'   => 'nullable|string|unique:categories',
            'icon'   => 'nullable|string',
            'status' => 'in:active,inactive',
        ]);
        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);
        return response()->json(['data' => Category::create($validated)], 201);
    }

    public function update(Request $request, $id)
    {
        $cat = Category::findOrFail($id);
        $cat->update($request->only(['name', 'slug', 'icon', 'status', 'parent_id']));
        return response()->json(['data' => $cat]);
    }

    public function destroy($id)
    {
        Category::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}