import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import BrandIcon from "../brand/BrandIcon";
import { categories, filterCategories } from "./catalog";

const asset = (file) => `${import.meta.env.BASE_URL || "/"}blissora/${file}`;

const CATEGORY_OPTIONS = [
  { id: "all", title: "All treatments", short: "All treatments" },
  ...categories,
];

const CATEGORY_ICONS = {
  all: "grid",
  hair: "scissors",
  spa: "flower",
  nails: "nails",
};

const FIELD_CLASSES = `
  flex min-h-[64px] w-full min-w-0 items-center
  gap-3.5 rounded-[14px] border border-transparent
  px-4 py-3 text-left
  transition-colors duration-200
  hover:border-brand-accent/40 hover:bg-brand-soft
  motion-reduce:transition-none
`;

const FIELD_LABEL = `
  block text-xs font-semibold leading-5 text-ink
`;

// Custom category dropdown
function CategoryDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);

  const dropdownId = useId();

  const selectedOption =
    CATEGORY_OPTIONS.find((option) => option.id === value) ||
    CATEGORY_OPTIONS[0];

  function openDropdown() {
    const index = CATEGORY_OPTIONS.findIndex((option) => option.id === value);

    setActiveIndex(Math.max(index, 0));
    setOpen(true);
  }

  function closeDropdown(restoreFocus = false) {
    setOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function selectOption(option) {
    onChange(option.id);
    closeDropdown(true);
  }

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    listboxRef.current?.focus({ preventScroll: true });

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [open]);

  // Keep keyboard-highlighted options visible.
  useEffect(() => {
    if (!open) return;

    document
      .getElementById(`${dropdownId}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, dropdownId, open]);

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openDropdown();
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeDropdown(true);
    }
  }

  function handleListKeyDown(event) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();

        setActiveIndex((current) => (current + 1) % CATEGORY_OPTIONS.length);
        break;

      case "ArrowUp":
        event.preventDefault();

        setActiveIndex(
          (current) =>
            (current - 1 + CATEGORY_OPTIONS.length) % CATEGORY_OPTIONS.length,
        );
        break;

      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;

      case "End":
        event.preventDefault();
        setActiveIndex(CATEGORY_OPTIONS.length - 1);
        break;

      case "Enter":
      case " ":
        event.preventDefault();
        selectOption(CATEGORY_OPTIONS[activeIndex]);
        break;

      case "Escape":
        event.preventDefault();
        closeDropdown(true);
        break;

      default:
        break;
    }
  }

  return (
    <div
      ref={dropdownRef}
      className="relative min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      {/* Dropdown trigger */}
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Treatment category: ${selectedOption.title}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={dropdownId}
        onClick={() => (open ? closeDropdown() : openDropdown())}
        onKeyDown={handleTriggerKeyDown}
        className={[
          FIELD_CLASSES,
          "focus-visible:!outline-none",
          "focus-visible:ring-2 focus-visible:ring-brand/20",
          open
            ? "border-brand-accent bg-brand-soft ring-2 ring-brand/10"
            : "bg-transparent",
        ].join(" ")}
      >
        <span className="shrink-0 text-brand">
          <BrandIcon
            name={CATEGORY_ICONS[selectedOption.id] || "grid"}
            size={23}
          />
        </span>

        <span className="min-w-0 flex-1">
          <span className={FIELD_LABEL}>Treatment category</span>

          <span className="mt-0.5 block truncate text-sm font-medium text-ink">
            {selectedOption.title}
          </span>
        </span>

        <BrandIcon
          name="down"
          size={17}
          className={[
            "shrink-0 text-muted transition-transform",
            "duration-200 motion-reduce:transition-none",
            open ? "rotate-180 text-brand" : "",
          ].join(" ")}
        />
      </button>

      {/* Custom dropdown panel */}
      <div
        hidden={!open}
        className="
          absolute inset-x-0 top-full z-30 mt-2
          overflow-hidden rounded-[18px]
          border border-line bg-surface
          p-2 shadow-floating
        "
      >
        <p
          className="
            px-3 pb-3 pt-2 text-[10px]
            font-semibold uppercase
            tracking-eyebrow text-muted
          "
          aria-hidden="true"
        >
          Choose a category
        </p>

        <div
          ref={listboxRef}
          id={dropdownId}
          role="listbox"
          aria-label="Treatment categories"
          aria-activedescendant={`${dropdownId}-option-${activeIndex}`}
          tabIndex={0}
          onKeyDown={handleListKeyDown}
          className="
            max-h-72 space-y-1 overflow-y-auto
            rounded-xl outline-none
          "
        >
          {CATEGORY_OPTIONS.map((option, index) => {
            const isSelected = value === option.id;
            const isHighlighted = activeIndex === index;

            return (
              <div
                key={option.id}
                id={`${dropdownId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(option)}
                className={[
                  "flex min-h-[52px] cursor-pointer",
                  "items-center gap-3 rounded-xl px-3 py-2",
                  "text-sm transition-colors duration-150",
                  "motion-reduce:transition-none",
                  isSelected
                    ? "bg-brand-soft font-semibold text-brand"
                    : isHighlighted
                      ? "bg-canvas text-ink"
                      : "text-ink hover:bg-canvas",
                  isHighlighted ? "ring-1 ring-inset ring-brand-accent/60" : "",
                ].join(" ")}
              >
                {/* Category icon */}
                <span
                  className={[
                    "flex h-9 w-9 shrink-0 items-center",
                    "justify-center rounded-[10px]",
                    isSelected
                      ? "bg-brand text-white"
                      : "bg-brand-soft text-brand",
                  ].join(" ")}
                >
                  <BrandIcon
                    name={CATEGORY_ICONS[option.id] || "grid"}
                    size={18}
                  />
                </span>

                <span className="min-w-0 flex-1">{option.title}</span>

                {isSelected && (
                  <BrandIcon
                    name="check"
                    size={18}
                    className="shrink-0 text-brand"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function TreatmentExplorer({ signedIn = false }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("all");

  const [applied, setApplied] = useState({
    category: "all",
    query: "",
  });

  const searchInputRef = useRef(null);

  const results = filterCategories(applied.category, applied.query);

  const hasFilter = applied.category !== "all" || Boolean(applied.query.trim());

  function explore(event) {
    event.preventDefault();

    setApplied({
      category: selected,
      query: query.trim(),
    });

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;

    document.getElementById("categories")?.scrollIntoView({
      block: "start",
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  function selectCategory(category) {
    setSelected(category);
    setQuery("");

    setApplied({
      category,
      query: "",
    });
  }

  function clearSearch() {
    setQuery("");
    searchInputRef.current?.focus();
  }

  return (
    <>
      {/* Hero section */}
      <section
        className="bl-market-hero bl-container"
        aria-labelledby="bl-hero-title"
      >
        <div className="bl-hero-stage">
          <div className="bl-hero-copy">
            <p className="bl-eyebrow">
              <span className="bl-dot" />
              BEAUTY &amp; WELLNESS, ON YOUR TERMS
            </p>

            <h1 id="bl-hero-title">
              Your time.
              <br />
              Your kind of <em>beauty.</em>
            </h1>

            <p className="bl-hero-description">
              Discover treatments that make you feel like yourself. A more
              thoughtful way to make time for you.
            </p>

            <div className="bl-hero-note">
              <BrandIcon name="heart" size={18} />A little self-care goes a long
              way.
            </div>
          </div>

          {/* Hero artwork */}
          <div className="bl-hero-image">
            <img
              src={asset("hero.svg")}
              alt="Editorial illustration of a calm salon interior with an arch mirror, chair and botanical details"
              width="720"
              height="560"
              fetchPriority="high"
            />

            <div className="bl-hero-image-caption">
              <span>THE ART OF SELF-CARE</span>
              <span>01 / BLISSORA</span>
            </div>
          </div>
        </div>

        {/* Redesigned treatment search bar */}
        <form
          className="
            bl-search-bar
            !gap-2 !overflow-visible
            !rounded-[22px] !p-2.5
          "
          onSubmit={explore}
          aria-label="Explore treatment categories"
        >
          {/* Search input */}
          <div
            className={`
              ${FIELD_CLASSES}
              cursor-text
              focus-within:border-brand-accent
              focus-within:bg-brand-soft
              focus-within:ring-2
              focus-within:ring-brand/10
            `}
            onClick={() => searchInputRef.current?.focus()}
          >
            <span className="shrink-0 text-brand">
              <BrandIcon name="search" size={23} />
            </span>

            <div className="min-w-0 flex-1">
              <label
                htmlFor="blissora-treatment-search"
                className={FIELD_LABEL}
              >
                What are you looking for?
              </label>

              <input
                ref={searchInputRef}
                id="blissora-treatment-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Haircut, massage, manicure…"
                type="search"
                name="treatment"
                autoComplete="off"
                className="
                  mt-0.5 block w-full min-w-0
                  appearance-none rounded-lg
                  !border-0 !bg-transparent
                  !p-0 !text-sm !text-ink
                  !shadow-none !outline-none
                  placeholder:text-muted/80
                  focus:!outline-none
                  focus:!ring-0
                  [&::-webkit-search-cancel-button]:hidden
                "
              />
            </div>

            {/* Clear search */}
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={(event) => {
                  event.stopPropagation();
                  clearSearch();
                }}
                className="
                  flex h-8 w-8 shrink-0
                  items-center justify-center
                  rounded-full text-muted
                  transition-colors
                  hover:bg-white hover:text-brand
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand/30
                "
              >
                <BrandIcon name="close" size={15} />
              </button>
            )}
          </div>

          {/* Custom category dropdown */}
          <CategoryDropdown value={selected} onChange={setSelected} />

          {/* Primary search action */}
          <button
            type="submit"
            className="
              bl-btn bl-btn-primary bl-search-button
              !min-h-[60px] !rounded-[14px]
              !bg-brand !px-6 !font-semibold
              !text-white
              transition-colors duration-200
              hover:!bg-brand-hover
              focus-visible:ring-2
              focus-visible:ring-brand/30
              focus-visible:ring-offset-2
              motion-reduce:transition-none
            "
          >
            Explore treatments
            <BrandIcon name="arrow" size={19} />
          </button>
        </form>
      </section>

      {/* Treatment discovery */}
      <section
        id="categories"
        className="bl-container bl-section bl-discover"
        aria-labelledby="bl-discover-title"
      >
        <div className="bl-section-head">
          <div>
            <p className="bl-eyebrow">FIND YOUR FEEL-GOOD</p>

            <h2 id="bl-discover-title">Explore by treatment</h2>

            <p className="bl-section-description">
              Whatever your ritual, start with what you love.
            </p>
          </div>

          <span className="bl-mini-note">
            <BrandIcon name="info" size={16} />
            Treatment guide · not live availability
          </span>
        </div>

        {/* Rounded category filters */}
        <div
          className="bl-filter-row"
          role="group"
          aria-label="Filter treatment categories"
        >
          {CATEGORY_OPTIONS.map(({ id, short }) => {
            const active = applied.category === id;

            return (
              <button
                key={id}
                type="button"
                className={[
                  "bl-chip !min-h-[42px]",
                  "!rounded-full !px-5",
                  "transition-colors duration-200",
                  "motion-reduce:transition-none",
                  active
                    ? "bl-chip--active !border-brand !bg-brand !text-white hover:!bg-brand-hover"
                    : "!border-line !bg-surface !text-muted hover:!border-brand-accent hover:!bg-brand-soft hover:!text-brand",
                ].join(" ")}
                aria-pressed={active}
                onClick={() => selectCategory(id)}
                data-filter={id}
              >
                {short}
              </button>
            );
          })}
        </div>

        {/* Search results status */}
        <p className="bl-results-status" role="status" aria-live="polite">
          {hasFilter
            ? `${results.length} ${
                results.length === 1 ? "category" : "categories"
              } found${
                applied.query.trim() ? ` for “${applied.query.trim()}”` : ""
              }`
            : `Browse all ${categories.length} categories`}
        </p>

        {/* Treatment category cards */}
        {results.length ? (
          <div className="bl-category-grid">
            {results.map((item) => (
              <article
                key={item.id}
                className="bl-category-card"
                data-category={item.id}
              >
                <div className="bl-category-image">
                  <img
                    src={asset(item.art)}
                    alt=""
                    width="560"
                    height="360"
                    loading="lazy"
                  />

                  <span className="bl-category-tag">{item.short}</span>
                </div>

                <div className="bl-category-body">
                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <ul
                    className="bl-treatment-list"
                    aria-label={`${item.title} examples`}
                  >
                    {item.treatments.map((treatment) => (
                      <li key={treatment}>{treatment}</li>
                    ))}
                  </ul>

                  <Link
                    className="bl-category-link"
                    to={signedIn ? "/account" : "/register"}
                  >
                    {signedIn ? "My account" : "Get started"}

                    <span className="bl-arrow-circle">
                      <BrandIcon name="arrow" size={18} />
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Empty search state */
          <div className="bl-empty">
            <span className="bl-icon-tile">
              <BrandIcon name="search" size={26} />
            </span>

            <h3>No matching treatments</h3>

            <p>Try another keyword or explore all categories.</p>

            <button
              className="
                bl-btn bl-btn-outline
                !rounded-xl
              "
              type="button"
              onClick={() => selectCategory("all")}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
