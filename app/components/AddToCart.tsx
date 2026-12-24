"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import type { Product } from "@/app/data/products";
import type { Choices } from "@/app/lib/options";
import FoodCustomizeModal from "./FoodCustomizeModal";
import OptionsModal from "./OptionsModal";

/** Adds an item to the cart. Plates open the sides first, and items with sizes ask for them. */
export default function AddToCart({
  product,
  className,
  short = false,
  preset,
  onChoosing,
}: {
  product: Product;
  className?: string;
  /** "Add" instead of "Add to cart", where room is tight. */
  short?: boolean;
  /** Options already picked by what is on screen, such as the jersey style. */
  preset?: Choices;
  /** Told when the choices open and close, so moving pages can pause. */
  onChoosing?: (open: boolean) => void;
}) {
  const { dispatch } = useCart();
  const [choosing, setChoosing] = useState(false);

  const choose = (open: boolean) => {
    setChoosing(open);
    onChoosing?.(open);
  };

  const add = () => {
    if (product.meal || product.options?.length) {
      choose(true);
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
      },
    });
  };

  // The page behind must not scroll away while someone is choosing.
  useEffect(() => {
    if (!choosing) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [choosing]);

  const Icon = short ? Plus : ShoppingCart;
  return (
    <>
      <button type="button" className={className} onClick={add} aria-label={`Add ${product.name} to cart`}>
        <Icon size="1.1em" aria-hidden="true" />
        {short ? "Add" : "Add to cart"}
      </button>
      {choosing &&
        createPortal(
          product.meal ? (
            <FoodCustomizeModal product={product} onClose={() => choose(false)} />
          ) : (
            <OptionsModal product={product} preset={preset} onClose={() => choose(false)} />
          ),
          document.body
        )}
    </>
  );
}
