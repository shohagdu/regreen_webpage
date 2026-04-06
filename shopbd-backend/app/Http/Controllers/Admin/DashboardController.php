<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{Order, Product, User};
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_revenue'    => Order::where('payment_status', 'paid')->sum('total'),
            'total_orders'     => Order::count(),
            'total_customers'  => User::where('role', 'customer')->count(),
            'avg_order_value'  => Order::avg('total'),
            'total_products'   => Product::where('status', 'active')->count(),
            'low_stock'        => Product::where('stock', '<=', 5)->count(),
            'pending_orders'   => Order::where('status', 'pending')->count(),
            'today_revenue'    => Order::whereDate('created_at', today())->where('payment_status','paid')->sum('total'),
        ];

        $monthly = Order::selectRaw("DATE_FORMAT(created_at, '%b') as month, SUM(total) as revenue")
            ->where('created_at', '>=', now()->subMonths(7))
            ->where('payment_status', 'paid')
            ->groupByRaw("DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b')")
            ->orderByRaw("DATE_FORMAT(created_at, '%Y-%m')")
            ->get();

        $recent_orders = Order::with('user')
            ->latest()->limit(10)->get()
            ->map(fn($o) => [
                'id'         => $o->id,
                'order_number'=> $o->order_number,
                'customer'   => $o->user?->name,
                'total'      => $o->total,
                'payment'    => $o->payment_method,
                'status'     => $o->status,
                'date'       => $o->created_at->format('M d'),
            ]);

        $category_sales = Order::join('order_items','orders.id','=','order_items.order_id')
            ->join('products','order_items.product_id','=','products.id')
            ->join('categories','products.category_id','=','categories.id')
            ->selectRaw('categories.name, COUNT(*) as count')
            ->groupBy('categories.name')
            ->orderByDesc('count')
            ->limit(5)->get();

        return response()->json(['data' => compact('stats','monthly','recent_orders','category_sales')]);
    }
}
