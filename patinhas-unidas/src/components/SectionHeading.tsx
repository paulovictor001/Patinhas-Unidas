interface Props {
  eyebrow: string;
  title: string;
  description?: string;
}

export default function SectionHeading({ eyebrow, title, description }: Props) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em] text-terracota">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-extrabold tracking-tight text-preto sm:text-3xl">
        {title}
      </h2>
      {description && <p className="mt-3 text-base text-preto/70">{description}</p>}
    </div>
  );
}
