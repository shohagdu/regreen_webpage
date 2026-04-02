<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($product)
    {
        $reviews = Review::with('user:id,name,avatar')
            ->where('product_id', $product)
            ->where('status', 'approved')
            ->orderBy('created_at', 'desc')
            ->paginate(10);
        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'rating'     => 'required|integer|min:1|max:5',
            'comment'    => 'nullable|string|max:1000',
        ]);

        $review = Review::updateOrCreate(
            ['user_id' => $request->user()->id, 'product_id' => $request->product_id],
            ['rating' => $request->rating, 'comment' => $request->comment, 'status' => 'pending']
        );

        return response()->json(['data' => $review], 201);
    }
}