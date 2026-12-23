"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingCart, Plus } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import type { Product } from "@/app/data/products";
import { productImageSize } from "@/app/lib/meal";
import { choicesKey, choicesNote, type Choices } from "@/app/lib/options";

interface ProductCardProps {
  product: Product;
  index?: number;
  variant?: "dark" | "light";
  imageFit?: "cover" | "contain";
}

export default function ProductCard({
  product,
  index = 0,
  variant = "dark",
  imageFit = "cover",
}: ProductCardProps) {
  const { dispatch } = useCart();

  const [choices, setChoices] = useState<Choices>({});
  const [missing, setMissing] = useState(false);
  const options = product.options ?? [];

  const handleAdd = () => {
    const note = choicesNote(product, choices);
    if (note === null) {
      setMissing(true);
      return;
    }
    dispatch({
      type: "ADD_ITEM",
      payload: {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        ...(options.length ? { note, optionsKey: choicesKey(product, choices) } : {}),
      },
    });
  };

  const isFood = product.category === "food";
  const currency = isFood ? "$" : "$";

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        ease: "easeOut" as any,
        delay: index * 0.1,
      }}
      className={`group relative rounded-2xl overflow-hidden product-card-hover border ${
        variant === "dark"
          ? "bg-nayo-white border-nayo-gold/25 hover:border-nayo-gold"
          : "bg-nayo-white border-nayo-green/25 hover:border-nayo-green"
      }`}
    >
      {/* Badge */}
      {product.badge && (
        <div className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full gold-gradient text-[10px] font-bold tracking-widest uppercase text-nayo-black">
          {product.badge}
        </div>
      )}

      {/* Image */}
      {imageFit === "contain" ? (
        <div className="relative bg-nayo-white">
          <Image
            src={product.image}
            alt={product.name}
            width={productImageSize(product.image).width}
            height={productImageSize(product.image).height}
            quality={95}
            className="w-full h-auto"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          />
        </div>
      ) : (
        <div className="relative h-64 sm:h-80 bg-[#F3F4F6] overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            quality={95}
            className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-nayo-black/50 via-transparent to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute inset-0 bg-nayo-black/30 backdrop-blur-sm" />
            <button
              onClick={handleAdd}
              className="relative z-10 btn-gold flex items-center gap-2 px-6 py-3 text-xs tracking-widest uppercase font-bold"
              aria-label={`Add ${product.name} to cart`}
            >
              <Plus size={14} />
              Quick Add
            </button>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-display text-nayo-black text-base leading-tight">
              {product.name}
            </h3>
            <p className="text-xs text-nayo-black/45 mt-1 leading-relaxed line-clamp-2">
              {product.description}
            </p>
          </div>
          <span className="text-nayo-gold font-bold text-lg whitespace-nowrap text-display flex-shrink-0">
            {currency}{product.price.toFixed(2)}
          </span>
        </div>

        {options.map((option) => (
          <fieldset key={option.id}>
            <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-nayo-black/60 mb-2">
              {option.name}
            </legend>
            <div className="flex flex-wrap gap-2">
              {option.choices.map((choice) => {
                const active = choices[option.id] === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setChoices({ ...choices, [option.id]: choice.id });
                      setMissing(false);
                    }}
                    className={`min-w-10 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-nayo-green bg-nayo-green text-white"
                        : "border-nayo-black/20 text-nayo-black/75 hover:border-nayo-gold"
                    }`}
                  >
                    {choice.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        {missing && (
          <p role="alert" className="text-xs text-red-600">
            Please choose a {options.map((option) => option.name.toLowerCase()).join(" and ")} first.
          </p>
        )}

        <button
          onClick={handleAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-nayo-gold/30 text-xs tracking-widest uppercase text-nayo-gold font-semibold hover:gold-gradient hover:text-nayo-black hover:border-transparent transition-all duration-300"
          id={`add-to-cart-${product.id}`}
        >
          <ShoppingCart size={13} />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
