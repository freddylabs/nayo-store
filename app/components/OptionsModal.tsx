"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import type { Product } from "@/app/data/products";
import { choicesKey, choicesNote, type Choices } from "@/app/lib/options";

/** Asks for the size, style and so on before an item goes in the cart. */
export default function OptionsModal({
  product,
  preset = {},
  onClose,
}: {
  product: Product;
  preset?: Choices;
  onClose: () => void;
}) {
  const { dispatch } = useCart();
  const [choices, setChoices] = useState<Choices>(preset);
  const [missing, setMissing] = useState(false);
  const options = product.options ?? [];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const add = () => {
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
        note,
        optionsKey: choicesKey(product, choices),
      },
    });
    onClose();
  };

  return (
    <div data-overlay="" className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <button type="button" tabIndex={-1} className="absolute inset-0 bg-black/60" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="options-title"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-nayo-white p-6 text-nayo-black"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="options-title" className="text-display text-2xl font-bold">
              {product.name}
            </h2>
            <p className="mt-1 font-semibold">${product.price.toFixed(2)}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="w-10 h-10 shrink-0 rounded-full border border-nayo-black/15 flex items-center justify-center"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-5">
          {options.map((option) => (
            <fieldset key={option.id}>
              <legend className="text-sm font-semibold mb-2">{option.name}</legend>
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
                      className={`min-w-12 min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                        active
                          ? "border-nayo-green bg-nayo-green text-white"
                          : "border-nayo-black/20 hover:border-nayo-gold"
                      }`}
                    >
                      {choice.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
        {missing && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            Please choose a {options.map((option) => option.name.toLowerCase()).join(" and ")} first.
          </p>
        )}
        <button
          type="button"
          onClick={add}
          className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 rounded-full gold-gradient text-sm font-bold"
        >
          <ShoppingCart size={16} />
          Add to cart
        </button>
      </div>
    </div>
  );
}
