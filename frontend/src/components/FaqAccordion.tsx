"use client";

import { useState } from "react";
import Link from "next/link";
import type { FaqItem } from "@/data/faqs";

interface FaqAccordionProps {
  faqs: FaqItem[];
  centered?: boolean;
}

export default function FaqAccordion({ faqs, centered = false }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div
      className={`faq-accordion${centered ? " faq-accordion--center" : ""}`}
      data-aos="fade-up"
    >
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={faq.question}
            className={`faq-item${isOpen ? " is-open" : ""}`}
          >
            <button
              type="button"
              className="faq-item__trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span>{faq.question}</span>
              <i
                className={`fas fa-chevron-${isOpen ? "up" : "down"}`}
                aria-hidden="true"
              />
            </button>

            <div className="faq-item__panel" hidden={!isOpen}>
              <p>
                {faq.answerParts.map((part, pIdx) =>
                  part.type === "link" ? (
                    <Link key={pIdx} href={part.href} className="faq-item__link">
                      {part.label}
                    </Link>
                  ) : (
                    <span key={pIdx}>{part.value}</span>
                  )
                )}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
