<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Category;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::where('status', 'active')
            ->orderBy('sort_order')
            ->get();
        return response()->json(['data' => $categories]);
    }

    public function show($slug)
    {
        $category = Category::where('slug', $slug)->where('status', 'active')->firstOrFail();
        return response()->json(['data' => $category]);
    }
}