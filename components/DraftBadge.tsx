/** Marks a blog post that is still a draft; only `npm run dev` shows drafts. */
export default function DraftBadge() {
  return (
    <span className="rounded-full border border-line bg-raised px-2 py-0.5 text-xs font-medium text-ink">Draft</span>
  );
}
