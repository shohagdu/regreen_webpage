<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use Illuminate\Http\Request;

class AdminCouponController extends Controller
{
    public function index()
    {
        return response()->json(['data' => Coupon::latest()->get()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code'      => 'required|string|unique:coupons,code',
            'type'      => 'required|in:fixed,percent',
            'value'     => 'required|numeric|min:1',
            'min_order' => 'nullable|numeric|min:0',
            'max_uses'  => 'nullable|integer|min:1',
            'expires_at'=> 'nullable|date',
        ]);
        $validated['code']   = strtoupper($validated['code']);
        $validated['status'] = 'active';
        return response()->json(['data' => Coupon::create($validated)], 201);
    }

    public function destroy($id)
    {
        Coupon::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}