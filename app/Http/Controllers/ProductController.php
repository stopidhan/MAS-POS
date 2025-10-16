<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index(Request $request)
{
    $query = Product::with('category')->latest();

    // Filter by category if provided
    if ($request->has('category_id')) {
        $query->where('category_id', $request->category_id);
    }

    // Search by name if provided
    if ($request->has('search')) {
        $search = $request->search;
        $query->where('name', 'like', "%{$search}%");
    }

    $products = $query->paginate(15);

    // Transform the photo_path to full URL
    $products->getCollection()->transform(function ($product) {
        $product->photo_url = $product->photo_path ?
            asset('storage/' . $product->photo_path) :
            asset('img/placeholder-product.png');
        return $product;
    });

    return response()->json($products);
}

    public function create()
    {
        $categories = Category::all();
        return Inertia::render('Product', [
            'categories' => $categories
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id' => ['required','exists:categories,id'],
            'name' => ['required','string','max:255'],
            'price' => ['required','numeric','min:0'],
            'photo' => ['nullable','image','max:2048'],
        ]);

        $path = null;
        if ($request->hasFile('photo')) {
            $path = $request->file('photo')->store('products', 'public');
        }

        $product = Product::create([
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'price' => $data['price'],
            'photo_path' => $path,
        ]);

        return response()->json($product->load('category'), 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate([
            'category_id' => ['required','exists:categories,id'],
            'name' => ['required','string','max:255'],
            'price' => ['required','numeric','min:0'],
            'photo' => ['nullable','image','max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            if ($product->photo_path) {
                Storage::disk('public')->delete($product->photo_path);
            }
            $product->photo_path = $request->file('photo')->store('products', 'public');
        }

        $product->fill([
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'price' => $data['price'],
        ])->save();

        return response()->json($product->load('category'));
    }

    public function destroy(Product $product)
    {
        if ($product->photo_path) {
            Storage::disk('public')->delete($product->photo_path);
        }
        $product->delete();
        return response()->noContent();
    }
}
