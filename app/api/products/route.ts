import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Product from "@/models/Product";
import { IMAGE_VARIANTS, ImageVariantType } from "@/models/Product";
// import { getServerSession } from "next-auth/next";
// import { authOptions } from "@/lib/auth";

// Auto-generate all variant × license combos
const generateVariants = (basePrice: number) => {
  const licenses = ["personal", "commercial"];
  const variants = [];

  for (const type of Object.keys(IMAGE_VARIANTS) as ImageVariantType[]) {
    for (const license of licenses) {
      variants.push({
        type,
        license,
        price: basePrice + (license === "commercial" ? 30 : 0),
      });
    }
  }

  return variants;
};
export async function GET() {
  try {
    await connectToDatabase();
    const products = await Product.find({}).lean();

    if (!products || products.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // 🛡️ Optional: Secure with admin-only access later
    // const session = await getServerSession(authOptions);
    // if (!session || session.user?.role !== "admin") {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    await connectToDatabase();
    const body = await request.json();

    const { name, description, imageUrl, basePrice } = body;

    if (!name || !description || !imageUrl || !basePrice) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const variants = generateVariants(basePrice);

    const newProduct = await Product.create({
      name,
      description,
      imageUrl,
      variants,
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

