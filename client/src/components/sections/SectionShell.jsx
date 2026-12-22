/** Editorial section frame: hairline rule on top, title in the left margin, content on the right.
    `wide` puts the title above full-width content (used for the projects grid). */
export default function SectionShell({ id, title, wide = false, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-16 border-t border-hairline py-20 md:py-28">
      <div className={`container-x ${wide ? '' : 'grid gap-10 md:grid-cols-12'}`}>
        <div className={wide ? 'mb-12 max-w-3xl' : 'md:col-span-4'}>
          <h2 id={`${id}-title`} className={`h-section ${wide ? '' : 'md:sticky md:top-28'}`}>{title}</h2>
        </div>
        <div className={wide ? '' : 'md:col-span-8'}>{children}</div>
      </div>
    </section>
  );
}
