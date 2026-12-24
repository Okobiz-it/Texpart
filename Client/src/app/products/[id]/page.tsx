import { Metadata } from "next";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import ProductDetailView from "@/components/ProductDetailView";
import { connectToDatabase } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import { Product } from "@/types";

interface PageProps {
  params: {
    id: string;
  };
}

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const dynamicParams = true;

function mapDocToProduct(doc: any): Product {
  const isAccessories =
    doc.division === "garments-accessories" || doc.division === "packaging-solutions";
  const cleanDesc = doc.description ? doc.description.replace(/<[^>]*>/g, " ").trim() : "";
  return {
    id: doc.slug || doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    division: doc.division,
    collection: isAccessories
      ? "Apparel Accessories & Packaging"
      : "Commercial Printing & Promotional Products",
    collectionId: isAccessories ? "accessories" : "commercial",
    category: doc.category || "General",
    brochureRef: isAccessories
      ? "Apparel Accessories Brochure"
      : "Commercial Printing Brochure",
    shortDesc: cleanDesc.slice(0, 160) || doc.name,
    fullDesc: doc.description || cleanDesc,
    image: doc.frontImage || (doc.images && doc.images[0]) || "",
    galleryImages:
      doc.images && doc.images.length > 0
        ? doc.images
        : doc.frontImage
          ? [doc.frontImage]
          : [],
    featured: !!doc.isFeatured,
    subItems: [],
    materials: [],
    finishes: [],
    specifications: {},
  };
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    await connectToDatabase();
    const query: any = {
      $or: [
        { slug: id },
        ...(mongoose.Types.ObjectId.isValid(id) ? [{ _id: id }] : []),
      ],
    };
    const doc = await ProductModel.findOne(query).lean();
    if (doc) {
      return mapDocToProduct(doc);
    }
  } catch (err) {
    console.error("Database lookup failed for product:", id, err);
  }
  return null;
}

async function getRelatedProducts(product: Product): Promise<Product[]> {
  try {
    await connectToDatabase();
    const divFilter =
      product.division === "packaging"
        ? "packaging-solutions"
        : product.division;
    const query: any = {
      slug: { $ne: product.slug || product.id },
      ...(divFilter ? { division: divFilter } : {}),
    };
    const docs = await ProductModel.find(query)
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
    return docs.map(mapDocToProduct);
  } catch (err) {
    console.error("Database lookup failed for related products:", err);
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct(params.id);
  if (!product) {
    return {
      title: "Product Not Found | Texpart",
    };
  }

  return {
    title: `${product.name} | Texpart`,
    description: product.shortDesc,
    openGraph: {
      title: `${product.name} | Texpart Design & Packaging Solutions`,
      description: product.shortDesc,
      images: product.image
        ? [
            {
              url: product.image,
              width: 1200,
              height: 800,
              alt: product.name,
            },
          ]
        : [],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const product = await getProduct(params.id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product);

  return (
    <ProductDetailView
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
