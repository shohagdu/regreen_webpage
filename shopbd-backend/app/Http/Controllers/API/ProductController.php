<?php
// ── ProductController ──────────────────────────────────────────────────────
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')->where('status', 'active');

        if ($request->category) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category));
        }
        if ($request->q) {
            $query->where(fn($q) => $q->where('name', 'like', "%{$request->q}%")->orWhere('description', 'like', "%{$request->q}%"));
        }
        if ($request->min_price) $query->where('sale_price', '>=', $request->min_price);
        if ($request->max_price) $query->where('sale_price', '<=', $request->max_price);
        if ($request->brands)    $query->whereIn('brand', explode(',', $request->brands));
        if ($request->rating)    $query->where('rating', '>=', $request->rating);

        $sort = $request->get('sort', 'popular');
        match ($sort) {
            'price_asc'  => $query->orderBy('sale_price', 'asc'),
            'price_desc' => $query->orderBy('sale_price', 'desc'),
            'newest'     => $query->orderBy('created_at', 'desc'),
            'rating'     => $query->orderBy('rating', 'desc'),
            default      => $query->orderBy('orders_count', 'desc'),
        };

        return response()->json($query->paginate(20));
    }

    public function show($slug)
    {
        $product = Product::with(['category', 'images', 'reviews.user', 'variants'])
            ->where('slug', $slug)->where('status', 'active')->firstOrFail();
        return response()->json(['data' => $product]);
    }

    public function featured()
    {
        $products = Product::where('status', 'active')->where('is_featured', true)
            ->orderBy('orders_count', 'desc')->limit(10)->get();
        return response()->json(['data' => $products]);
    }

    public function flashSale()
    {
        $products = Product::where('status', 'active')->where('is_flash_sale', true)
            ->orderBy('sale_price', 'asc')->limit(12)->get();
        return response()->json(['data' => $products]);
    }

    public function search(Request $request)
    {
        $q = $request->get('q', '');
        $products = Product::where('status', 'active')
            ->where(fn($query) => $query->where('name', 'like', "%{$q}%")->orWhere('brand', 'like', "%{$q}%"))
            ->limit(10)->get(['id', 'name', 'slug', 'sale_price', 'image']);
        return response()->json(['data' => $products]);
    }
}
