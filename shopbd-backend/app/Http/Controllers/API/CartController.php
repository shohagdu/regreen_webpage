<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $items = CartItem::with('product')
            ->where('user_id', $request->user()->id)
            ->get();
        return response()->json(['data' => $items]);
    }

    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'qty'        => 'integer|min:1',
            'variant_id' => 'nullable|integer',
        ]);

        $item = CartItem::updateOrCreate(
            [
                'user_id'    => $request->user()->id,
                'product_id' => $request->product_id,
                'variant_id' => $request->variant_id,
            ],
            ['qty' => $request->get('qty', 1)]
        );

        return response()->json(['data' => $item->load('product')], 201);
    }

    public function update(Request $request, $id)
    {
        $request->validate(['qty' => 'required|integer|min:1']);

        $item = CartItem::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();
        $item->update(['qty' => $request->qty]);

        return response()->json(['data' => $item]);
    }

    public function remove(Request $request, $id)
    {
        CartItem::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail()
            ->delete();

        return response()->json(['message' => 'Removed']);
    }

    public function clear(Request $request)
    {
        CartItem::where('user_id', $request->user()->id)->delete();
        return response()->json(['message' => 'Cart cleared']);
    }

    public function applyCoupon(Request $request)
    {
        $request->validate(['code' => 'required|string']);

        $coupon = Coupon::where('code', strtoupper($request->code))->first();

        if (!$coupon || !$coupon->isValid()) {
            return response()->json(['message' => 'Invalid or expired coupon'], 422);
        }

        return response()->json(['data' => $coupon]);
    }
}