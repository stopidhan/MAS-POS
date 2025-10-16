<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CashierController extends Controller
{
    public function index()
    {
        // Get all categories for the filter
        $categories = Category::all();

        return Inertia::render('Kasir', [
            'categories' => $categories,
        ]);
    }

    public function processPayment(Request $request)
    {
        // Get the current cart
        $cart = $request->user()->cart;

        // Create an order from the cart
        $order = Order::create([
            'user_id'  => $request->user()->id,
            'subtotal' => $cart->subtotal,
            'discount' => $cart->discount,
            'tax'      => $cart->tax,
            'total'    => $cart->total,
        ]);

        // Transfer cart items to order items
        foreach ($cart->items as $item) {
            $order->items()->create([
                'product_id' => $item->product_id,
                'qty'        => $item->qty,
                'price'      => $item->price,
                'line_total' => $item->line_total,
            ]);
        }

        // Clear the cart
        $cart->items()->delete();
        $cart->update([
            'subtotal' => 0,
            'discount' => 0,
            'tax'      => 0,
            'total'    => 0,
        ]);

        return response()->json($order);
    }
}
