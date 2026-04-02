<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    public function index(Request $request)
    {
        $q = Order::with('user');
        if ($request->status)  $q->where('status', $request->status);
        if ($request->search)  $q->where(fn($x) => $x->where('order_number', 'like', "%{$request->search}%")
            ->orWhereHas('user', fn($u) => $u->where('name', 'like', "%{$request->search}%")));
        if ($request->from)    $q->whereDate('created_at', '>=', $request->from);
        if ($request->to)      $q->whereDate('created_at', '<=', $request->to);
        return response()->json($q->latest()->paginate(20));
    }

    public function show($id)
    {
        $order = Order::with(['user', 'items.product'])->findOrFail($id);
        return response()->json(['data' => $order]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:pending,processing,shipped,delivered,cancelled']);
        $order = Order::findOrFail($id);
        $order->update(['status' => $request->status]);
        return response()->json(['data' => $order]);
    }
}