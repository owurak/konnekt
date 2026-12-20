import { useMemo, useState } from "react";
import type { BusinessListing } from "@/types";
import { normalize } from "@/utils/helpers";
import { cn } from "@/utils/cn";
import { Badge } from "./ui";
import { Icon } from "./Icon";
import { BUSINESS_LISTINGS } from "@/data/listings";

export function getDirectoryMatches(category: string, search: string, source: BusinessListing[] = BUSINESS_LISTINGS) {
  const query = normalize(search);
  return source
    .filter((business) => (business.status || "approved") === "approved")
    .filter((business) => {
      const matchesCategory = !category || business.category === category;
      const matchesSearch =
        !query ||
        [business.name, business.category, business.description, business.location, business.sellerName, business.price]
          .join(" ")
          .toLowerCase()
          .includes(query);
      return matchesSearch && (query ? true : matchesCategory);
    })
    .sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime());
}

export function DirectorySection({
  title,
  categories,
  selectedCategory,
  onSelect,
}: {
  title: string;
  categories: Array<{ title: string; image: string }>;
  selectedCategory: string;
  onSelect: (category: string) => void;
}) {
  return (
    <div>
      <h2 className="font-heading text-[2rem] font-black leading-tight text-white sm:text-4xl">{title}</h2>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
        {categories.map((category) => (
          <button
            key={category.title}
            className={cn(
              "group overflow-hidden rounded-xl bg-[#0B2A3C] text-left shadow-lg shadow-black/10 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-[#2DD4BF]/70",
              selectedCategory === category.title && "ring-2 ring-[#2DD4BF]"
            )}
            type="button"
            onClick={() => onSelect(category.title)}
          >
            <div className="relative h-[9.55rem] overflow-hidden sm:h-48">
              <img className="h-full w-full object-cover opacity-72 transition duration-300 group-hover:scale-105 group-hover:opacity-90" src={category.image} alt={category.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071D2B]/70 to-transparent" />
            </div>
            <p className="px-3 py-3 text-center text-base font-bold leading-tight text-white sm:text-xl">{category.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function BusinessResults({ title, businesses }: { title: string; businesses: BusinessListing[] }) {
  const [selectedListing, setSelectedListing] = useState<BusinessListing | null>(null);
  const [locationFilter, setLocationFilter] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  const locations = useMemo(
    () => Array.from(new Set(businesses.map((business) => business.location).filter(Boolean))).sort(),
    [businesses]
  );

  const visibleBusinesses = useMemo(() => {
    const filtered = locationFilter
      ? businesses.filter((business) => business.location === locationFilter)
      : [...businesses];

    if (sortBy === "newest") {
      return filtered.sort(
        (a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime()
      );
    }
    if (sortBy === "verified") {
      return filtered.sort((a, b) => Number(b.verified) - Number(a.verified));
    }
    return filtered;
  }, [businesses, locationFilter, sortBy]);

  const openWhatsApp = (business: BusinessListing) => {
    const phone = business.phone.replace(/\D/g, "");
    const text = encodeURIComponent(`Hello ${business.name}, I found your listing on Konnekt and would like to enquire.`);
    window.open(phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const shareListing = async (business: BusinessListing) => {
    const shareData = {
      title: `${business.name} on Konnekt`,
      text: business.description,
      url: window.location.href,
    };
    if (navigator.share) {
      await navigator.share(shareData).catch(() => undefined);
      return;
    }
    await navigator.clipboard?.writeText(window.location.href);
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-heading text-2xl font-black text-white sm:text-3xl">{title || "Listings"}</h2>
        <span className="rounded-full bg-[#00A86B] px-3 py-1 text-xs font-bold text-white">{visibleBusinesses.length} found</span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <label className="relative block">
          <Icon name="location" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <select
            className="h-11 w-full rounded-xl border border-white/12 bg-[#2a2a2a] pl-10 pr-3 text-sm text-white outline-none focus:border-[#008a58]"
            value={locationFilter}
            onChange={(event) => setLocationFilter(event.target.value)}
            aria-label="Filter listings by location"
          >
            <option value="">All locations</option>
            {locations.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
        </label>
        <label className="relative block">
          <Icon name="filter" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <select
            className="h-11 w-full rounded-xl border border-white/12 bg-[#2a2a2a] pl-10 pr-3 text-sm text-white outline-none focus:border-[#008a58]"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort listings"
          >
            <option value="recommended">Recommended</option>
            <option value="newest">Newest first</option>
            <option value="verified">Verified first</option>
          </select>
        </label>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {visibleBusinesses.length ? visibleBusinesses.map((business) => (
          <article key={business.id} className="overflow-hidden rounded-2xl bg-white text-[#071D2B] shadow-lg shadow-cyan-950/10 ring-1 ring-slate-200">
            <div className="relative h-44 bg-[#E6F7F4]">
              {business.imageUrl ? (
                <img className="h-full w-full object-cover" src={business.imageUrl} alt={business.name} />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#0B2A3C] px-5 text-center font-heading text-2xl font-black text-white/80">
                  {business.category}
                </div>
              )}
              <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                {business.verified ? <Badge tone="green">Verified</Badge> : <Badge>New seller</Badge>}
                {business.status === "pending" ? <Badge tone="red">Pending approval</Badge> : null}
              </div>
              {business.price ? (
                <div className="absolute bottom-3 left-3 rounded-full bg-[#FFB020] px-3 py-1 text-sm font-extrabold text-[#241604] shadow-lg">
                  {business.price}
                </div>
              ) : null}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#071D2B]">{business.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#0F766E]">{business.category}</p>
                </div>
                {business.condition ? <Badge tone="primary">{business.condition}</Badge> : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{business.description}</p>
              <div className="mt-4 grid gap-2 text-sm text-slate-500">
                <p className="flex items-center gap-2"><Icon name="location" className="h-4 w-4 text-[#00A86B]" />{business.location}</p>
                {business.phone ? <p className="flex items-center gap-2"><Icon name="mail" className="h-4 w-4 text-[#00A86B]" />{business.phone}</p> : null}
                {business.sellerName ? <p className="flex items-center gap-2"><Icon name="user" className="h-4 w-4 text-[#00A86B]" />{business.sellerName}</p> : null}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  className="rounded-xl bg-[#003b1f] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#00502b]"
                  type="button"
                  onClick={() => setSelectedListing(business)}
                >
                  View details
                </button>
                {business.phone ? (
                  <button
                    className="rounded-xl bg-[#25D366] px-3 py-2.5 text-sm font-bold text-[#073b21] transition hover:bg-[#20bd5a]"
                    type="button"
                    onClick={() => openWhatsApp(business)}
                  >
                    WhatsApp
                  </button>
                ) : (
                  <button
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-600"
                    type="button"
                    onClick={() => void shareListing(business)}
                  >
                    Share listing
                  </button>
                )}
              </div>
            </div>
          </article>
        )) : (
          <div className="col-span-full rounded-2xl border border-dashed border-cyan-200 bg-white/8 p-8 text-center">
            <p className="text-base font-semibold text-white/65">No businesses found in this category yet.</p>
          </div>
        )}
      </div>
      {selectedListing ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={selectedListing.name}>
          <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white text-[#071D2B] shadow-2xl sm:max-w-xl sm:rounded-3xl">
            {selectedListing.imageUrl ? (
              <img className="h-56 w-full rounded-t-3xl object-cover" src={selectedListing.imageUrl} alt={selectedListing.name} />
            ) : (
              <div className="flex h-56 items-center justify-center rounded-t-3xl bg-[#0B2A3C] font-heading text-3xl font-black text-white">
                {selectedListing.category}
              </div>
            )}
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge tone={selectedListing.verified ? "green" : "primary"}>
                    {selectedListing.verified ? "Verified business" : "New seller"}
                  </Badge>
                  <h2 className="mt-3 font-heading text-2xl font-black">{selectedListing.name}</h2>
                  <p className="mt-1 text-sm font-bold text-[#0F766E]">{selectedListing.category}</p>
                </div>
                <button
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  aria-label="Close listing details"
                >
                  <Icon name="x" />
                </button>
              </div>
              <p className="mt-4 leading-7 text-slate-600">{selectedListing.description}</p>
              <div className="mt-5 grid gap-3 rounded-2xl bg-[#F8FAF9] p-4 text-sm">
                <p className="flex items-center gap-2"><Icon name="location" className="h-4 w-4 text-[#00A86B]" />{selectedListing.location}</p>
                {selectedListing.price ? <p><strong>Price:</strong> {selectedListing.price}</p> : null}
                {selectedListing.condition ? <p><strong>Condition:</strong> {selectedListing.condition}</p> : null}
                {selectedListing.sellerName ? <p><strong>Seller:</strong> {selectedListing.sellerName}</p> : null}
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {selectedListing.phone ? (
                  <button className="rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-[#073b21]" type="button" onClick={() => openWhatsApp(selectedListing)}>
                    WhatsApp
                  </button>
                ) : null}
                {selectedListing.website ? (
                  <a className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold text-[#0B6B3A]" href={selectedListing.website} target="_blank" rel="noreferrer">
                    Visit website
                  </a>
                ) : null}
                <button className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600" type="button" onClick={() => void shareListing(selectedListing)}>
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
