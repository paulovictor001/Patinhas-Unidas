interface Props {
  title: string;
  description?: string;
}

export default function SectionHeading({ title, description }: Props) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <h2 className="heading-section">
        {title}
      </h2>
      {description && <p className="body-copy mt-3">{description}</p>}
    </div>
  );
}
