<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{

    public function show(Request $request)
    {
        $cart = $this->getOrCreateCart($request);
        return response()->json($cart->load('items.product'));
    }

    public function addItem(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required','exists:products,id'],
            'qty' => ['nullable','integer','min:1'],
        ]);

        $cart = $this->getOrCreateCart($request);
        $product = Product::findOrFail($data['product_id']);
        $qty = $data['qty'] ?? 1;

        DB::transaction(function () use ($cart, $product, $qty) {
            $item = $cart->items()->where('product_id', $product->id)->lockForUpdate()->first();
            $newQty = ($item?->qty ?? 0) + $qty;
            $price = $product->price;

            if ($item) {
                $item->update([
                    'qty' => $newQty,
                    'price' => $price,
                    'line_total' => $price * $newQty,
                ]);
            } else {
                $cart->items()->create([
                    'product_id' => $product->id,
                    'qty' => $qty,
                    'price' => $price,
                    'line_total' => $price * $qty,
                ]);
            }

            $this->recalc($cart->refresh());
        });

        return response()->json($cart->load('items.product'));
    }

    public function setQty(Request $request, CartItem $item)
    {
        $request->validate(['qty' => ['required','integer','min:0']]);
        $this->ensureOwner($request, $item->cart);

        if ($request->integer('qty') === 0) {
            return $this->removeItem($request, $item);
        }

        DB::transaction(function () use ($item, $request) {
            $qty = $request->integer('qty');
            $item->update([
                'qty' => $qty,
                'line_total' => $item->price * $qty,
            ]);
            $this->recalc($item->cart()->lockForUpdate()->first());
        });

        return response()->json($item->cart->load('items.product'));
    }

    public function removeItem(Request $request, CartItem $item)
    {
        $this->ensureOwner($request, $item->cart);

        DB::transaction(function () use ($item) {
            $cart = $item->cart;
            $item->delete();
            $this->recalc($cart->refresh());
        });

        return response()->json($item->cart->load('items.product'));
    }

    public function clear(Request $request)
    {
        $cart = $this->getOrCreateCart($request);

        DB::transaction(function () use ($cart) {
            $cart->items()->delete();
            $this->recalc($cart->refresh());
        });

        return response()->json($cart->load('items.product'));
    }

    public function setDiscount(Request $request)
    {
        $data = $request->validate(['amount' => ['required','numeric','min:0']]);
        $cart = $this->getOrCreateCart($request);
        $cart->discount = (float) $data['amount'];
        $this->recalc($cart);
        return response()->json($cart->refresh()->load('items.product'));
    }

    public function setTaxRate(Request $request)
    {
        $data = $request->validate(['rate' => ['required','numeric','min:0']]);
        $cart = $this->getOrCreateCart($request);
        $cart->tax_rate = (float) $data['rate'];
        $this->recalc($cart);
        return response()->json($cart->refresh()->load('items.product'));
    }

    private function getOrCreateCart(Request $request): Cart
    {
        return Cart::firstOrCreate(
            ['user_id' => $request->user()->id, 'status' => Cart::STATUS_OPEN],
            ['subtotal' => 0, 'discount' => 0, 'tax_rate' => 0, 'tax' => 0, 'total' => 0]
        )->load('items.product');
    }

    private function ensureOwner(Request $request, Cart $cart): void
    {
        abort_unless($cart->user_id === $request->user()->id, 403);
    }

    private function recalc(Cart $cart): void
    {
        $subtotal = (float) $cart->items()->sum('line_total');
        $discount = min((float) $cart->discount, $subtotal);
        $taxable = max(0, $subtotal - $discount);
        $tax = round($taxable * ((float) $cart->tax_rate / 100), 2);
        $total = $taxable + $tax;

        $cart->update([
            'subtotal' => $subtotal,
            'discount' => $discount,
            'tax' => $tax,
            'total' => $total,
        ]);
    }
}
