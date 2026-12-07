export default function AnnouncementBar() {
  return (
    <div className="border-b border-white/10 bg-[#141413] px-4 py-2 text-center text-[11px] font-medium tracking-[0.08em] text-[#FAF8F5]">
      <p>
        Complimentary insured shipping above ₹999{" "}
        <span className="mx-2 text-[#D4944E]">&bull;</span> Cash on Delivery across India{" "}
        <span className="mx-2 hidden text-[#D4944E] sm:inline">&bull;</span>{" "}
        <span className="hidden sm:inline">7-Day Hassle-Free Returns</span>
      </p>
    </div>
  );
}
